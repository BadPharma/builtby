// Cart and stock rules for the demo shop. Whole pence everywhere. A cart is {"productId:variantId": qty}; stock is the same shape.
(function(root){
var DELIVER=500,FREE_OVER=4000;
function key(p,v){return p+":"+v}
function left(stock,k,cart){return Math.max(0,(stock[k]||0)-((cart&&cart[k])||0))}
// add n (may be negative); unchanged if it would go past the stock on the shelf or below zero
function add(cart,stock,k,n){var c=cart[k]||0,t=c+n;if(t<0||t>(stock[k]||0))return cart;var o={};for(var i in cart)o[i]=cart[i];if(t===0)delete o[k];else o[k]=t;return o}
function pence(products,k){var a=k.split(":");for(var i=0;i<products.length;i++)if(products[i].id===a[0])for(var j=0;j<products[i].variants.length;j++)if(products[i].variants[j].id===a[1])return products[i].variants[j].pence;return 0}
function subtotal(products,cart){var t=0;for(var k in cart)t+=pence(products,k)*cart[k];return t}
function delivery(method,sub){return method==="deliver"&&sub>0&&sub<FREE_OVER?DELIVER:0}
function items(cart){var n=0;for(var k in cart)n+=cart[k];return n}
// order placed: take the cart off the shelf
function commit(cart,stock){var o={};for(var k in stock)o[k]=stock[k]-(cart[k]||0);return o}
function fmt(p){return "\u00a3"+(p/100).toFixed(2)}
var api={DELIVER:DELIVER,FREE_OVER:FREE_OVER,key:key,left:left,add:add,pence:pence,subtotal:subtotal,delivery:delivery,items:items,commit:commit,fmt:fmt};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.PetalCart=api;
})(this);
