'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {runInNewContext}=require('node:vm');

const window={};
runInNewContext(readFileSync(join(__dirname,'..','flashcard-photos.js'),'utf8'),{window});
const {lookup,markup}=window.BWPhotos;

test('unknown and unrelated senses render no image or placeholder',()=>{
 for(const [word,meaning] of [
  ['cape','áo choàng'],['port','cổng kết nối'],['pine','nhung nhớ'],
  ['uniform','đồng đều'],['reception','sự tiếp nhận'],['compass','phạm vi'],
  ['temporary','tạm thời'],['copper','đồng đều'],['glacier','']
 ]){
  assert.equal(lookup({word,meaning}),null,word);
  assert.equal(markup({english:word,meaning}),'',word);
 }
});

test('known senses keep local photos with their credits in both lesson formats',()=>{
 for(const [word,meaning,key] of [
  ['Port (n.)','cảng biển','wharf'],['glacier','sông băng','glacier'],
  ['pine','cây thông','pine'],['uniform','đồng phục','uniform']
 ]){
  for(const field of ['word','english']){
   const card={[field]:word,meaning:meaning.normalize('NFD')};
   const photo=lookup(card);
   assert.equal(photo?.key,key);
   assert.ok(photo.src.startsWith('/flashcard-photos/'));
   assert.ok(photo.source && photo.licence);
   assert.ok(markup(card).includes(photo.src));
  }
 }
});
