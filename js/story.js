/* ===== সাইটের সব লেখা, দুই ভাষায়। {নাম}/{name} = দর্শকের নাম, {নামের}/{name's} = "রানার", "Rana's" =====
   bn = বাংলা, en = English। একটা বদলালে অন্যটাও বদলাবেন। */
const TEXT={
bn:{
 story:[
  {title:'বইয়ের অসীম জগৎ',text:'লাইব্রেরির ভেতরে ঢুকতেই {নাম} দেখল, চারদিকে শুধু বই আর বই। উঁচু কাঠের আলমারি ছুঁয়েছে ছাদ। কোথাও পুরোনো ইতিহাস, কোথাও অজানা ভবিষ্যৎ, আবার কোথাও হাজারো না-বলা গল্প।'},
  {title:'না-লেখা বই',text:'লাইব্রেরির এক তাকে {নাম} দেখল একটা রহস্যময় বই। তার মলাটে কিছুই লেখা নেই।'},
  {title:'লাইব্রেরি তোমাকে চেনে',text:'{নাম}, আমরা তোমাকে চিনি। আজ কোথায় যেতে চাও?',then:'এবার {নাম} বুঝতে পারল, এই লাইব্রেরির প্রতিটি বই একটি নতুন পৃথিবী। প্রতিটি মলাটের পেছনে অপেক্ষা করছে আলাদা একটি গল্প।'},
  {title:'তোমার পছন্দের বই',text:'কোনো বই তোমাকে নিয়ে যাবে অতীতে, কোনোটি ভবিষ্যতে। কোনো বই হাসাবে, কোনোটি ভাবাবে। তুমি কোন জগতে প্রবেশ করতে চাও? একটা বইয়ে চাপ দাও।'},
  {title:'গল্পের কোনো শেষ নেই',text:'রাতের এই রহস্যময় দরজা হয়তো আবার বন্ধ হয়ে যাবে। কিন্তু বইয়ের জগৎ কখনো শেষ হয় না। কারণ, প্রতিটি নতুন বই মানেই আরেকটি নতুন যাত্রা।'}],
 noName:'পাঠক',
 /* না-লেখা বইয়ের ভেতরের লেখা: প্রথম পাতা, প্রশ্ন, আর না লিখলে যা আসে */
 unwritten:{first:['এই বইটি বহু বছর ধরে অপেক্ষা করছে।','কিন্তু এর লেখক এখনো আসেনি।'],ask:'তোমার জীবনের সবচেয়ে বড় স্বপ্ন কী?',later:'কিছু স্বপ্ন লেখার আগে একটু সময় চায়।'},
 last:['যে নিজের','গল্প খুঁজে পায়,','সে কখনো','হারিয়ে যায় না।'],end:'একটি বই বন্ধ হয়, কিন্তু তার গল্প বেঁচে থাকে পাঠকের মনে।',
 shelf:{bangla:'বাংলা সাহিত্য',english:'ইংরেজি সাহিত্য',history:'ইতিহাস',science:'বিজ্ঞান',children:'শিশুদের বই',religion:'ধর্ম ও দর্শন',world:'বিশ্বের বই',law:'আইন'},
 when:{past:'অতীত',future:'ভবিষ্যৎ',unknown:'অজানা'},
 ui:{lang:'English',langLabel:'Switch to English',home:'হোম',books:'বইয়ের সংগ্রহ',about:'পরিচিতি',contact:'যোগাযোগ',menu:'মেনু ও দৃশ্যগুলো',scenes:'দৃশ্যগুলো',nav:'প্রধান মেনু',look:'টেনে চারদিক দেখুন, যেকোনো আলমারিতে চাপ দিন',near:'কাছের আলমারিতে যান',turn:'পাতা উল্টাও',
  dreamAsk:'নিজের ভাষায় একটা লাইন লেখো',dreamHint:'আমার স্বপ্ন...',dreamGo:'পাতায় লেখো',dreamNote:'এই লেখা শুধু তোমার কাছেই থাকবে।',dreamLater:'এখন না, পরে লিখব',explore:'লাইব্রেরি ঘুরে দেখো →',take:'বইটা হাতে নাও',toEnd:'গল্পের শেষটা দেখো',
  soundOn:'শব্দ চালু করুন',soundOff:'শব্দ বন্ধ করুন',sound:'বৃষ্টির শব্দ',skip:'গল্প বাদ দিয়ে বই দেখুন',close:'বন্ধ করুন',again:'গল্পটা আবার দেখুন',
  aboutText:'লাইব্রেরিটা কার, কবে শুরু আর কাদের জন্য, সেই কথা এখানে বসবে।',contactText:'ঠিকানা, ফোন আর ইমেইল পেলে এখানে বসবে।',foot:'',all:'সব বই',filter:'কোন আলমারির বই',more:'আরও বই দেখুন',
  pick:'একটা বই বেছে নিন',pickNote:'যে বইয়ে চাপ দেবেন, সেটা সামনে আসবে',soon:'এই আলমারির বই শিগগির আসছে।',hall:'হলে ফিরুন',shelfBack:'তাকে রাখুন',prevShelf:'আগের আলমারি',nextShelf:'পরের আলমারি',prevBook:'আগের বই',nextBook:'পরের বই',prevPage:'আগের পাতা',nextPage:'পরের পাতা',openBook:'বই খুলুন',closeBook:'মলাট বন্ধ করুন',details:'বইয়ের পরিচয়',browse:'বই দেখা',
  year:'প্রথম প্রকাশ',country:'দেশ',language:'মূল ভাষা',genre:'বিষয়',publisher:'প্রথম প্রকাশক',pageCount:'পৃষ্ঠা',fact:'মজার কথা',bce:'খ্রিস্টপূর্ব ',about2:'আনুমানিক ',written:'রচনাকাল',order:'অর্ডার',borrow:'ধার',read:'২ পাতা পড়ুন',
  notYet:'অর্ডার আর ধার নেওয়া এখনো চালু হয়নি।',locked:'তালাবন্ধ',lockedText:'বাকিটা পড়তে অর্ডার বা ধার নিন',mapOf:'মানচিত্রে ',intro:'পরিচয়',page:'পাতা'}},
en:{
 story:[
  {title:'The Endless World of Books',text:'Inside the library, {name} sees books and nothing but books. Tall wooden bookcases reach up to the ceiling. Some hold old history, some an unknown future, and some a thousand untold stories.'},
  {title:'The Unwritten Book',text:'On one of the shelves, {name} notices a mysterious book. There is nothing written on its cover.'},
  {title:'The Library Knows You',text:'{name}, we know you. Where would you like to go today?',then:'Now {name} understands: every book in this library is a new world, and behind every cover a different story is waiting.'},
  {title:'A Book of Your Choice',text:'Some books will take you to the past, some to the future. Some will make you laugh, some will make you think. Which world would you like to enter? Choose a book.'},
  {title:'The Story Never Ends',text:'The mysterious door of this night may close again. But the world of books never ends, because every new book is another new journey.'}],
 noName:'Reader',
 unwritten:{first:['This book has been waiting for many years.','But its author has not come yet.'],ask:'What is the biggest dream of your life?',later:'Some dreams need a little time before they are written.'},
 last:['Those who find','their own story','are never','lost.'],end:'A book closes, but its story lives on in the reader’s heart.',
 shelf:{bangla:'Bengali Literature',english:'English Literature',history:'History',science:'Science',children:'Children’s Books',religion:'Religion and Philosophy',world:'Books of the World',law:'Law'},
 when:{past:'The past',future:'The future',unknown:'The unknown'},
 ui:{lang:'বাংলা',langLabel:'বাংলায় দেখুন',home:'Home',books:'Books',about:'About',contact:'Contact',menu:'Menu and scenes',scenes:'Scenes',nav:'Main menu',look:'Drag to look around, tap any bookcase',near:'Go to the nearest bookcase',turn:'Turn the page',
  dreamAsk:'Write one line in your own words',dreamHint:'My dream...',dreamGo:'Write it in',dreamNote:'What you write stays only with you.',dreamLater:'Not now, I’ll write later',explore:'Explore the Library →',take:'Take the book',toEnd:'See how the story ends',
  soundOn:'Turn sound on',soundOff:'Turn sound off',sound:'Rain sound',skip:'Skip the story, see the books',close:'Close',again:'See the story again',
  aboutText:'Who the library belongs to, when it began and who it is for will go here.',contactText:'The address, phone and email will go here.',foot:'',all:'All books',filter:'Which bookcase',more:'Show more books',
  pick:'Choose a book',pickNote:'The book you tap comes forward',soon:'The books of this bookcase are coming soon.',hall:'Back to the hall',shelfBack:'Put it back',prevShelf:'Previous bookcase',nextShelf:'Next bookcase',prevBook:'Previous book',nextBook:'Next book',prevPage:'Previous page',nextPage:'Next page',openBook:'Open the book',closeBook:'Close the cover',details:'About the book',browse:'Looking at books',
  year:'First published',country:'Country',language:'Original language',genre:'Subject',publisher:'First publisher',pageCount:'Pages',fact:'Did you know?',bce:' BCE',about2:'About ',written:'Written',order:'Order',borrow:'Borrow',read:'Read 2 pages',
  notYet:'Ordering and borrowing are not open yet.',locked:'Locked',lockedText:'Order or borrow the book to read the rest',mapOf:'On the map: ',intro:'Introduction',page:'Page'}}
};
/* ===== নিচের অংশ ভাষা বদলানোর কাজ করে, এখানে হাত দেওয়ার দরকার নেই ===== */
let LANG='bn',STORY,UNWRITTEN,LAST_LINE,END_LINE,NO_NAME;
const UI=k=>TEXT[LANG].ui[k],digits=n=>LANG==='bn'?String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]):String(n),tr=o=>o==null?'':typeof o==='object'?o[LANG]||'':String(o);
const onLang=[]; // যারা ভাষা বদলালে নতুন করে আঁকে
const useLang=l=>{LANG=TEXT[l]?l:'bn';const x=TEXT[LANG];STORY=x.story;UNWRITTEN=x.unwritten;LAST_LINE=x.last;END_LINE=x.end;NO_NAME=x.noName};
{let l='';try{l=localStorage.getItem('lib-lang')||''}catch{}useLang(l||'bn')}
