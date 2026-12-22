// run: node price.test.js
var assert=require("assert"),P=require("./price.js");
assert.strictEqual(P.stemsPence({}),0);
assert.strictEqual(P.fmt(0),"£0.00");
assert.strictEqual(P.stemsPence({daisy:1}),150);
// 9 stems: 6 ranunculus + 3 tulip = 21.00 + 6.60
var nine={ranunculus:6,tulip:3};
assert.strictEqual(P.count(nine),9);assert.strictEqual(P.fmt(P.stemsPence(nine)),"£27.60");
// 100-stem mix: 20 of each = 20 x (1.50+2.20+3.50+2.00+1.80)
var full={daisy:20,tulip:20,ranunculus:20,lavender:20,eucalyptus:20};
assert.strictEqual(P.count(full),100);assert.strictEqual(P.fmt(P.stemsPence(full)),"£220.00");
var odd={daisy:33,tulip:17,ranunculus:9,lavender:23,eucalyptus:18};
assert.strictEqual(P.count(odd),100);assert.strictEqual(P.stemsPence(odd),33*150+17*220+9*350+23*200+18*180);
// cap and floor
assert.strictEqual(P.apply(full,"daisy",1),20);assert.strictEqual(P.apply(full,"daisy",10),20);
assert.strictEqual(P.apply(full,"daisy",-10),10);assert.strictEqual(P.apply({daisy:0},"daisy",-1),0);
assert.strictEqual(P.apply({daisy:95},"daisy",10),95);assert.strictEqual(P.apply({daisy:90},"daisy",10),100);
console.log("price tests passed");
