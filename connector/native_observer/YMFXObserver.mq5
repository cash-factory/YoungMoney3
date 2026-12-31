#property strict
#property version "1.01"
#property description "YM-FX read-only observer. No order submission, DLLs or network requests."

// Install exactly once per explicitly selected terminal. The observer emits
// advisory local notifications; broker history remains authoritative for fills.
#define CAPACITY 512
input long ExpectedDemoLogin=0;
input string ExpectedDemoServer="";
struct Observation
  {
   ulong seq;
   string kind;
   long utc_seconds;
   ulong monotonic_ms;
   int transaction_type;
   ulong deal;
   ulong order;
   ulong position_ticket;
   ulong position_id;
   string sl;
   string tp;
   ulong dropped;
  };
Observation queue[CAPACITY];
int head=0, count=0, output=INVALID_HANDLE;
ulong sequence=0, dropped=0;
long expected_login=0;
string expected_server="", session="";
bool failed=false, identity_lost=false;
ulong last_heartbeat=0;
bool last_connected=false;

bool IdentityMatches()
  {
   return AccountInfoInteger(ACCOUNT_TRADE_MODE)==ACCOUNT_TRADE_MODE_DEMO &&
          AccountInfoInteger(ACCOUNT_LOGIN)==expected_login &&
          AccountInfoString(ACCOUNT_SERVER)==expected_server;
  }

void Push(string kind, int transaction_type=-1, ulong deal=0,
          ulong order=0, ulong position_ticket=0, ulong position_id=0,
          string sl="", string tp="")
  {
   sequence++;
   if(count>=CAPACITY)
     {
      dropped++;
      return;
     }
   int tail=(head+count)%CAPACITY;
   queue[tail].seq=sequence;
   queue[tail].kind=kind;
   queue[tail].utc_seconds=(long)TimeGMT();
   queue[tail].monotonic_ms=GetTickCount64();
   queue[tail].transaction_type=transaction_type;
   queue[tail].deal=deal;
   queue[tail].order=order;
   queue[tail].position_ticket=position_ticket;
   queue[tail].position_id=position_id;
   queue[tail].sl=sl;
   queue[tail].tp=tp;
   queue[tail].dropped=dropped;
   count++;
  }

bool Drain()
  {
   if(output==INVALID_HANDLE || failed) return false;
   // Disk I/O is outside OnTradeTransaction. The bounded queue reports loss;
   // terminal-internal queue loss and abrupt process death may be invisible.
   while(count>0)
     {
      Observation row=queue[head];
      ResetLastError();
      uint n=FileWrite(output,"YMFX1",session,row.seq,row.kind,expected_login,
                      expected_server,row.utc_seconds,row.monotonic_ms,
                      row.transaction_type,row.deal,row.order,row.position_ticket,
                      row.position_id,row.sl,row.tp,row.dropped);
      if(n==0 || GetLastError()!=0)
        {
         failed=true;
         Print("YM-FX observer stopped: local write failed. Reconcile from broker history.");
         return false;
        }
      head=(head+1)%CAPACITY;
      count--;
     }
   ResetLastError();
   FileFlush(output);
   if(GetLastError()!=0)
     {
      failed=true;
      Print("YM-FX observer stopped: local flush failed. Reconcile from broker history.");
      return false;
     }
   return true;
  }

int OnInit()
  {
   // MT5 can reinitialize an attached EA without clearing its program globals.
   // A fresh session file must start at sequence 1 and cannot reuse a queued
   // row, drop counter, or failure/identity flag from the previous session.
   if(output!=INVALID_HANDLE) return INIT_FAILED;
   head=0;
   count=0;
   sequence=0;
   dropped=0;
   failed=false;
   identity_lost=false;
   last_heartbeat=0;
   last_connected=false;
   session="";
   expected_login=ExpectedDemoLogin;
   expected_server=ExpectedDemoServer;
   if(AccountInfoInteger(ACCOUNT_TRADE_MODE)!=ACCOUNT_TRADE_MODE_DEMO || !IdentityMatches())
     {
      Print("YM-FX observer requires the explicitly selected demo account.");
      return INIT_FAILED;
     }
   if(expected_login<=0 || expected_server=="" ||
      StringFind(expected_server,"\t")>=0 || StringFind(expected_server,"\n")>=0 ||
      StringFind(expected_server,"\r")>=0 || StringFind(expected_server,"\"")>=0)
      return INIT_FAILED;
   session=StringFormat("%I64d-%I64u-%I64d",(long)TimeGMT(),GetTickCount64(),ChartID());
   string file="YMFX\\observer-"+session+".tsv";
   if(FileIsExist(file)) return INIT_FAILED; // Never overwrite existing evidence.
   output=FileOpen(file,FILE_WRITE|FILE_CSV|FILE_ANSI|FILE_SHARE_READ,'\t',CP_UTF8);
   if(output==INVALID_HANDLE)
     {
      Print("YM-FX observer could not open its local journal.");
      return INIT_FAILED;
     }
   Push("start");
   last_connected=(bool)TerminalInfoInteger(TERMINAL_CONNECTED);
   last_heartbeat=GetTickCount64();
   Push(last_connected ? "heartbeat" : "disconnected");
   if(!Drain() || !EventSetTimer(1))
     {
      FileClose(output);
      output=INVALID_HANDLE;
      return INIT_FAILED;
     }
   return INIT_SUCCEEDED;
  }

void OnTradeTransaction(const MqlTradeTransaction &trans,
                        const MqlTradeRequest &request,
                        const MqlTradeResult &result)
  {
   if(failed || identity_lost) return;
   if(!IdentityMatches()) { identity_lost=true; return; }
   // A request event does NOT provide reliable transaction ticket fields.
   if(trans.type==TRADE_TRANSACTION_REQUEST) return;
   ulong pid=0;
   string sl="",tp="";
   if(trans.position>0 && PositionSelectByTicket(trans.position))
     {
      pid=(ulong)PositionGetInteger(POSITION_IDENTIFIER);
      int digits=(int)SymbolInfoInteger(PositionGetString(POSITION_SYMBOL),SYMBOL_DIGITS);
      if(digits>=0 && digits<=16)
        {
         sl=DoubleToString(PositionGetDouble(POSITION_SL),digits);
         tp=DoubleToString(PositionGetDouble(POSITION_TP),digits);
        }
     }
   // Observed current state, not guaranteed to be the state at event time.
   ulong deal=0;
   if(trans.type==TRADE_TRANSACTION_DEAL_ADD || trans.type==TRADE_TRANSACTION_DEAL_UPDATE ||
      trans.type==TRADE_TRANSACTION_DEAL_DELETE) deal=trans.deal;
   Push("transaction",(int)trans.type,deal,trans.order,trans.position,pid,sl,tp);
  }

void OnTimer()
  {
   if(identity_lost || !IdentityMatches())
     {
      Push("identity_changed");
      Drain();
      failed=true;
      ExpertRemove();
      return;
     }
   if(!Drain()) { ExpertRemove(); return; }
   bool connected=(bool)TerminalInfoInteger(TERMINAL_CONNECTED);
   ulong now=GetTickCount64();
   if(connected!=last_connected || now-last_heartbeat>=15000)
     {
      Push(connected ? "heartbeat" : "disconnected");
      last_connected=connected;
      last_heartbeat=now;
      if(!Drain()) ExpertRemove();
     }
  }

void OnDeinit(const int reason)
  {
   EventKillTimer();
   if(output!=INVALID_HANDLE)
     {
      if(!failed)
        {
         Drain();
         Push(identity_lost || !IdentityMatches() ? "identity_changed" : "stop");
         Drain();
        }
      FileClose(output);
      output=INVALID_HANDLE;
     }
  }
