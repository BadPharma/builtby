// Prices in whole pence so totals never pick up float errors.
(function(root){
var PENCE={daisy:150,tulip:220,ranunculus:350,lavender:200,eucalyptus:180};
var CAP=100,WRAP=400,DELIVER=500;
function stemsPence(counts){var t=0;for(var id in PENCE)t+=(counts[id]||0)*PENCE[id];return t}
function count(counts){var n=0;for(var id in PENCE)n+=counts[id]||0;return n}
// new count for one type after adding d (negative to remove); unchanged if it would pass the cap or go below 0
function apply(counts,id,d){var c=counts[id]||0;return(c+d<0||count(counts)+d>CAP)?c:c+d}
function fmt(p){return "£"+(p/100).toFixed(2)}
var api={PENCE:PENCE,CAP:CAP,WRAP:WRAP,DELIVER:DELIVER,stemsPence:stemsPence,count:count,apply:apply,fmt:fmt};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.PetalPrice=api;
})(this);
