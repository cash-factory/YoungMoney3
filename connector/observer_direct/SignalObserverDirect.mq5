#property strict
#property version "1.010"
#property description "YM-FX Observer Direct M1 demo pilot — read-only evidence transport"

input string PairingCode="";
#define ORIGIN "https://ym-fx-staging.ethical-hacker263.workers.dev"
#define VERSION "1.010"
string token="", bound_server="", terminal_id="";
long bound_login=0;
bool approved=false, halted=false, claim_sent=false;
ulong next_attempt=0;
int delay_seconds=10;
string status="Waiting for demo connection";
string panel="YMFX_DIRECT_M1_STATUS";

string Quote(const string value)
  {
   string result="\"";
   for(int i=0;i<StringLen(value);i++)
     {
      ushort c=StringGetCharacter(value,i);
      if(c==34) result+="\\\"";
      else if(c==92) result+="\\\\";
      else if(c<32) result+=StringFormat("\\u%04x",c);
      else result+=ShortToString(c);
     }
   return result+"\"";
  }

string TerminalFingerprint()
  {
   uchar bytes[],key[],digest[];
   string path=TerminalInfoString(TERMINAL_DATA_PATH);
   int n=StringToCharArray(path,bytes,0,-1,CP_UTF8);
   if(n<=1) return "";
   ArrayResize(bytes,n-1);
   if(CryptEncode(CRYPT_HASH_SHA256,bytes,key,digest)!=32) return "";
   string value="";
   for(int i=0;i<32;i++) value+=StringFormat("%02x",digest[i]);
   return value;
  }

bool SameAccount()
  {
   return TerminalInfoInteger(TERMINAL_CONNECTED) &&
          AccountInfoInteger(ACCOUNT_TRADE_MODE)==ACCOUNT_TRADE_MODE_DEMO &&
          AccountInfoInteger(ACCOUNT_LOGIN)==bound_login &&
          AccountInfoString(ACCOUNT_SERVER)==bound_server;
  }

string Identity()
  {
   return "\"login\":"+Quote(IntegerToString(bound_login))+
          ",\"server\":"+Quote(bound_server)+",\"terminal\":"+Quote(terminal_id)+
          ",\"mode\":0,\"version\":"+Quote(VERSION);
  }

void Show(const string text)
  {
   status=text;
   if(ObjectFind(0,panel)<0)
     {
      ObjectCreate(0,panel,OBJ_LABEL,0,0,0);
      ObjectSetInteger(0,panel,OBJPROP_CORNER,CORNER_LEFT_UPPER);
      ObjectSetInteger(0,panel,OBJPROP_XDISTANCE,18);
      ObjectSetInteger(0,panel,OBJPROP_YDISTANCE,26);
      ObjectSetInteger(0,panel,OBJPROP_FONTSIZE,10);
      ObjectSetString(0,panel,OBJPROP_FONT,"Segoe UI");
      ObjectSetInteger(0,panel,OBJPROP_SELECTABLE,false);
     }
   ObjectSetInteger(0,panel,OBJPROP_COLOR,clrLightSlateGray);
   ObjectSetString(0,panel,OBJPROP_TEXT,"YM-FX | OBSERVER DIRECT  •  DEMO  •  "+status);
   ChartRedraw();
  }

int Post(const string action,const string body,string &reply)
  {
   if(!SameAccount()) return -2;
   char data[],result[];
   int n=StringToCharArray(body,data,0,-1,CP_UTF8);
   if(n<1) return -1;
   ArrayResize(data,n-1);
   string headers="Content-Type: application/json\r\n";
   if(token!="") headers+="Authorization: Bearer "+token+"\r\n";
   string result_headers;
   ResetLastError();
   int code=WebRequest("POST",ORIGIN+"/api/mt5/observer/device/"+action,headers,2000,data,result,result_headers);
   // Do not log request bodies, credentials, response payloads or terminal paths.
   if(ArraySize(result)>8192) return -1;
   reply=CharArrayToString(result,0,-1,CP_UTF8);
   return code;
  }

bool IsHex(const string value,const int size)
  {
   if(StringLen(value)!=size) return false;
   for(int i=0;i<size;i++)
     {
      ushort c=StringGetCharacter(value,i);
      if(!((c>=48 && c<=57)||(c>=97 && c<=102))) return false;
     }
   return true;
  }

// Responses are the pinned server's compact JSON contract, not arbitrary JSON.
string ReadToken(const string reply)
  {
   string key="\"token\":\"";
   int at=StringFind(reply,key);
   if(at<0) return "";
   string value=StringSubstr(reply,at+StringLen(key),64);
   if(!IsHex(value,64)||StringSubstr(reply,at+StringLen(key)+64,1)!="\"") return "";
   return value;
  }

string UInt(const ulong x) { return Quote(StringFormat("%I64u",x)); }
string Num(const double x) { return DoubleToString(x,16); }

bool DealJson(const ulong ticket,string &body)
  {
   long order,pos,at,msc,type,entry,reason,magic;
   double vol,price,commission,swap,profit,fee,sl,tp;
   string symbol,comment,external;
   // Every property getter must succeed; a default zero after a failed read
   // is not broker evidence.
   if(!HistoryDealGetInteger(ticket,DEAL_ORDER,order)||
      !HistoryDealGetInteger(ticket,DEAL_POSITION_ID,pos)||
      !HistoryDealGetInteger(ticket,DEAL_TIME,at)||
      !HistoryDealGetInteger(ticket,DEAL_TIME_MSC,msc)||
      !HistoryDealGetInteger(ticket,DEAL_TYPE,type)||
      !HistoryDealGetInteger(ticket,DEAL_ENTRY,entry)||
      !HistoryDealGetInteger(ticket,DEAL_REASON,reason)||
      !HistoryDealGetInteger(ticket,DEAL_MAGIC,magic)||
      !HistoryDealGetDouble(ticket,DEAL_VOLUME,vol)||
      !HistoryDealGetDouble(ticket,DEAL_PRICE,price)||
      !HistoryDealGetDouble(ticket,DEAL_COMMISSION,commission)||
      !HistoryDealGetDouble(ticket,DEAL_SWAP,swap)||
      !HistoryDealGetDouble(ticket,DEAL_PROFIT,profit)||
      !HistoryDealGetDouble(ticket,DEAL_FEE,fee)||
      !HistoryDealGetDouble(ticket,DEAL_SL,sl)||
      !HistoryDealGetDouble(ticket,DEAL_TP,tp)||
      !HistoryDealGetString(ticket,DEAL_SYMBOL,symbol)||
      !HistoryDealGetString(ticket,DEAL_COMMENT,comment)||
      !HistoryDealGetString(ticket,DEAL_EXTERNAL_ID,external)) return false;
   body="{\"ticket\":"+UInt(ticket)+",\"order\":"+UInt((ulong)order)+",\"position_id\":"+UInt((ulong)pos)+
     ",\"time\":"+IntegerToString(at)+",\"time_msc\":"+IntegerToString(msc)+
     ",\"type\":"+IntegerToString(type)+",\"entry\":"+IntegerToString(entry)+",\"reason\":"+IntegerToString(reason)+
     ",\"magic\":"+UInt((ulong)magic)+",\"symbol\":"+Quote(symbol)+",\"volume\":"+Num(vol)+",\"price\":"+Num(price)+
     ",\"commission\":"+Num(commission)+",\"swap\":"+Num(swap)+",\"profit\":"+Num(profit)+",\"fee\":"+Num(fee)+
     ",\"sl\":"+Num(sl)+",\"tp\":"+Num(tp)+",\"comment\":"+Quote(comment)+",\"external_id\":"+Quote(external)+"}";
   return true;
  }

void Backoff()
  {
   delay_seconds=MathMin(delay_seconds*2,120);
   next_attempt=GetTickCount64()+(ulong)delay_seconds*1000;
  }

int OnInit()
  {
   // M1 is RAM-only. After a reload, revoke the old binding and pair again.
   // Never persist bearer credentials in an unprotected terminal file.
   token=""; approved=false; halted=false; claim_sent=false;
   delay_seconds=10; next_attempt=0;
   bound_login=AccountInfoInteger(ACCOUNT_LOGIN);
   bound_server=AccountInfoString(ACCOUNT_SERVER);
   terminal_id=TerminalFingerprint();
   if(bound_login<=0||bound_server==""||terminal_id==""||
      AccountInfoInteger(ACCOUNT_TRADE_MODE)!=ACCOUNT_TRADE_MODE_DEMO||!IsHex(PairingCode,32))
      { Print("Observer Direct M1 requires a demo account and fresh pairing code."); return INIT_PARAMETERS_INCORRECT; }
   Show("Ready to pair");
   if(!EventSetTimer(1)) return INIT_FAILED;
   return INIT_SUCCEEDED;
  }

void OnTimer()
  {
   if(halted||GetTickCount64()<next_attempt) return;
   if(AccountInfoInteger(ACCOUNT_LOGIN)!=bound_login||AccountInfoString(ACCOUNT_SERVER)!=bound_server||
      AccountInfoInteger(ACCOUNT_TRADE_MODE)!=ACCOUNT_TRADE_MODE_DEMO)
     { halted=true; token=""; Show("Account changed — revoke and re-pair"); return; }
   if(!SameAccount()) { Show("Broker offline — waiting"); Backoff(); return; }
   next_attempt=GetTickCount64()+10000;
   string response="";
   if(token=="")
     {
      if(claim_sent) { Show("Pairing uncertain — issue a fresh code"); halted=true; return; }
      claim_sent=true;
      int result=Post("claim","{"+Identity()+",\"code\":"+Quote(PairingCode)+"}",response);
      if(result==200) token=ReadToken(response);
      if(token=="") { Show("Pairing not confirmed — check HTTPS and re-pair"); halted=true; return; }
      Show("Confirm detected account in YM-FX"); return;
     }
   if(!approved)
     {
      int result=Post("poll","{"+Identity()+"}",response);
      if(result==200&&StringFind(response,"\"state\":\"active\"")>=0)
        {approved=true;delay_seconds=10;Show("Confirmed — preparing evidence");}
      else if(result==401||result==403||result==409){halted=true;token="";Show("Pairing blocked — check dashboard");}
      else {Show("Waiting for dashboard confirmation");Backoff();}
      return;
     }
   // Limited M1 smoke window; does not claim historical or complete coverage.
   // The broker history selection and replay are authoritative only for these
   // sampled tickets. Full durable backfill belongs to milestone 2.
   datetime end=TimeCurrent();
   if(end<=0||!HistorySelect(end-7*86400,end))
      {Show("Broker history unavailable");Backoff();return;}
   int total=HistoryDealsTotal(),start=MathMax(0,total-20);
   string batch="[";
   for(int index=start;index<total;index++)
     {
      ulong ticket=HistoryDealGetTicket(index);
      string evidence;
      if(ticket==0||!DealJson(ticket,evidence)) {Show("Broker evidence unavailable");Backoff();return;}
      if(index>start) batch+=",";
      batch+=evidence;
     }
   batch+="]";
   if(!SameAccount()) {Show("Account changed — sync held");halted=true;token="";return;}
   int result=Post("sync","{"+Identity()+",\"deals\":"+batch+"}",response);
   if(result==200&&StringFind(response,"\"ok\":true")>=0)
     {
      Show("Evidence acknowledged • coverage unverified");
      delay_seconds=10;
      next_attempt=GetTickCount64()+20000;
     }
   else if(result==401||result==403||result==409)
     {Show("Sync held — inspect pairing or evidence");halted=true;token="";}
   else {Show("Sync unavailable — retrying");Backoff();}
  }

void OnDeinit(const int reason)
  {
   EventKillTimer(); token=""; ObjectDelete(0,panel); ChartRedraw();
  }
