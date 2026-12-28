// Stream large discovery lists in pieces, so individual messages stay small.
export function sendReport(report,send){
 if(report.entries)for(const [i,row] of report.entries.entries()){
  for(const key of ['maps','urls','links']){
   if(row[key]?.length>256){
    for(let n=0;n<row[key].length;n+=256)send({part:{i,key,values:row[key].slice(n,n+256)}})
    row[key]=[]
   }
  }
 }
 send({report})
}
