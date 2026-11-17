import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseLanguage,greetingFor,greetingSequence,stored,navigationMode} from '../src/language.mjs';
test('language negotiation respects preference order and explicit selection',()=>{
 assert.equal(chooseLanguage(['fr-FR','zh-TW','en-US']),'zh');
 assert.equal(chooseLanguage(['en-GB','zh-CN']),'en');
 assert.equal(chooseLanguage(['zh-CN'],'en'),'en');
 assert.equal(chooseLanguage(['ja-JP']),'en');
 assert.equal(chooseLanguage([]),'en');
 assert.equal(chooseLanguage(['zh-Hans'],'invalid'),'zh');
});
test('native greeting and site content are negotiated independently',()=>{
 assert.equal(greetingFor(['ja-JP']),'こんにちは');
 assert.equal(greetingFor(['ar-SA']),'مرحبا');
 assert.equal(greetingFor(['ru-RU']),'Привет');
 assert.equal(greetingFor(['fr-FR'],'zh'),'你好');
 assert.equal(greetingFor(['unknown']),'Hello');
});
test('opening ends on the selected greeting without an earlier duplicate',()=>{
 for (const target of ['你好','Hello','こんにちは']) {
  const words=greetingSequence(target);
  assert.equal(words.at(-1),target);
  assert.equal(words.filter(word=>word===target).length,1);
  assert.equal(words.length,9);
  assert.equal(new Set(words).size,9);
 }
});
test('blocked storage does not prevent site access',()=>{
 assert.equal(stored({getItem(){throw Error('blocked')}},'language'),null);
 assert.equal(stored({setItem(){throw Error('blocked')}},'language','en'),null);
 const oldWindow=globalThis.window;
 globalThis.window=Object.defineProperty({},'localStorage',{get(){throw Error('blocked')}});
 assert.equal(stored('localStorage','language'),null);
 globalThis.window=oldWindow;
});
test('detail navigation replaces its entry so returning does not reopen it',()=>{
 assert.equal(navigationMode(null,'web',false,false),'pushState');
 assert.equal(navigationMode('web',null,true,false),'back');
 assert.equal(navigationMode('web',null,false,false),'replaceState');
 assert.equal(navigationMode('web','film',true,false),'replaceState');
 assert.equal(navigationMode('web',null,true,true),'replaceState');
});
