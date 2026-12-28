// Only in the event selector build. The calling fixture supplies the career.
function branchTrial(v,kind='lead'){
 v.budget={...wallet(v),coins:Math.max(20,Number(wallet(v).coins)),offer:v.day,branch:branchStart(kind)};
 delete v.budget.rural;
}
