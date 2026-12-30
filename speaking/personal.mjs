// Everyday reasons that can apply across hobbies, including unfamiliar ones.
// Match the reason itself rather than guessing it from the hobby.
const list=[];
function add(term,ipa,meaning,tip,forms,match,edits,cue,probe,priority=2){
  list.push({term,ipa:'/'+ipa+'/',meaning,tip,forms,match,edits,cue,probe,priority});
}
const cost='Why does the cost matter to you?';
const time='What does that time mean to you?';
const people='How do you feel after spending time with them?';
const detail='What’s one small detail you remember from the last time?';
add('on a budget','ɒn ə ˈbʌdʒɪt','với ngân sách hạn hẹp','Dùng “on a budget” khi em chỉ có một khoản nhất định để chi.',
 /on a (?:tight |limited )?budget/,/\b(?:i have (?:very )?little money to spend|i have a (?:tight|limited|small) budget|ngan sach han hep)\b/,
 [[/\bI have a (?:limited|small) budget\b/i,'I’m on a budget']], 'Mức chi em đặt ra ảnh hưởng thế nào tới lựa chọn của em?',cost,3);
add('save money','seɪv ˈmʌni','tiết kiệm tiền','Dùng “save money by” với động từ thêm -ing để nêu cách em tiết kiệm.',
 /sav(?:e|es|ed|ing) (?:me |us |some |more )?money/,/\b(?:spend less money|cut (?:my )?costs|tiet kiem (?:tien|chi phi)|ton it tien)\b/,
 [[/\bspend less money\b/i,'save money'],[/\bcut (?:my )?costs\b/i,'save money']], 'So với cách khác, em tiết kiệm được khoản nào?',cost,3);
add('out of obligation','aʊt əv ˌɒblɪˈɡeɪʃn','vì bổn phận, vì thấy mình phải làm','Đặt “out of obligation” sau việc em làm vì trách nhiệm.',
 /out of (?:a sense of )?obligation/,/\b(?:because i (?:have to|feel obliged to|feel i must)(?:$| do it\b)|i have no choice|my (?:parents|mum|dad|mom|mother|father) (?:make|makes|force|forces) me|i am forced to (?:practise|practice|do chores|look after|help|work)|out of duty|vi bat buoc|vi bi ep)\b/,
 [[/\bbecause I (?:have to|feel obliged to|feel I must)(?: do it)?(?=[.!?,]|$)/i,'out of obligation'],[/\bout of duty\b/i,'out of obligation']],
 'Nếu được tự chọn, em muốn dùng thời gian đó vào việc gì?', 'How would you spend that time if you had a choice?',3);
add('feel less lonely','fiːl les ˈləʊnli','cảm thấy bớt cô đơn','“Lonely” nói về cảm giác cô đơn. “Alone” chỉ việc ở một mình.',
 /(?:feel|feels|felt|feeling) less lonely/,/\b(?:(?:i am|im|i feel|feeling) (?:so |a bit |really )?lonely|feel less alone|bot co don|thay co don)\b/,
 [[/\bfeel less alone\b/i,'feel less lonely']], 'Sau khi làm việc này, em có thấy bớt cô đơn không?', 'How do you usually feel afterwards?',3);
add('pass the time','pɑːs ðə taɪm','giết thời gian','Có thể dùng “just to pass the time” khi chờ đợi hoặc không có việc gì làm.',
 /pass(?:es|ed|ing)? the time/,/\b(?:kill time|when im bored|i (?:feel|am) bored|im bored|nothing (?:else )?to do|giet thoi gian|cho do chan)\b/,
 [[/\bkill time\b/i,'pass the time']], 'Lần gần nhất em làm vậy để đỡ chán, em nhớ nhất chi tiết nào?',detail,2);
add('spend time together','spend taɪm təˈɡeðə','dành thời gian bên nhau','Nếu chủ ngữ là “we”, em có thể nói “we spend time together”.',
 /(?:spend|spends|spent|spending) (?:some |more |much )?time together/,/\b(?:we (?:rarely|hardly|seldom) (?:see|meet) each other|we (?:can |get to )?be together|we can hang out together|(?:can |to )play with my (?:friends|family)|spend time with (?:my|our) (?:family|friends|dad|mother|father|brother|sister|mum|mom|parents)|it gap nhau)\b/,
 [[/\bwe can hang out together\b/i,'we can spend time together']], 'Khoảng thời gian được ở bên nhau có ý nghĩa gì với em?',time);
add('a regular part of my routine','ə ˈreɡjələ pɑːt əv maɪ ruːˈtiːn','một việc quen thuộc trong lịch sinh hoạt','Đặt tên hoạt động trước “is a regular part of my routine”.',
 /a regular part of (?:my|our) (?:daily |weekly )?routine/,/\b(?:part of my daily routine|something i do regularly|i regularly|every single day|every weekend|thuong xuyen)\b/,
 [[/\bsomething I do regularly\b/i,'a regular part of my routine']], 'Lần gần nhất em làm việc ấy có gì đáng nhớ?',detail,0);
add('get some sleep','ɡet səm sliːp','ngủ một chút, tranh thủ ngủ','“Get some sleep” không ấn định em ngủ bao lâu.',
 /(?:get|gets|got|getting) (?:some|a little|more) sleep/,/\b(?:i sleep|to sleep|and sleep|go to bed|di ngu|em ngu|ve nha ngu)\b/,
 [[/\b(I|want to|and|so I can) sleep(?=[,.!?]|$| (?:when|for|before|after|because|until|at)\b)/i,'$1 get some sleep']], 'Khi thức dậy, em cảm thấy thế nào?','How do you feel when you wake up?',1);
add('get home','ɡet həʊm','về đến nhà','“Get home” nhấn vào lúc em về đến nhà. Em có thể nối bằng “When I get home, …”.',
 /(?:get|got|gets|getting) home/,/\b(?:go home|come home|arrive (?:at )?home|ve nha)\b/,
 [[/\barrive (?:at )?home\b/i,'get home']], 'Vừa về đến nhà, em thường làm gì đầu tiên?',null,0);
add('feel worn out','fiːl wɔːn aʊt','cảm thấy kiệt sức','Dùng “worn out” khi rất mệt, mạnh hơn “tired”.',
 /(?:feel|feels|feeling|felt|im|am|was) (?:completely |absolutely )?worn out/,/\b(?:exhausted|drained|very tired|really tired|so tired|kiet suc|rat met|met ra roi)\b/,
 [[/\b(?:I['’]m|I am|I feel) (?:exhausted|drained|very tired|really tired|so tired)\b/i,'I feel worn out']],
 'Nếu còn sức, em sẽ muốn làm gì vào lúc đó?','What would you be doing if you weren’t so tired?',2);
add('get away from it all','ɡet əˈweɪ frəm ɪt ɔːl','tạm rời xa mọi áp lực thường ngày','Dùng cụm này khi em muốn rời nhịp sống quen thuộc để nghỉ ngơi.',
 /(?:get|got|getting|gets) away from it all/,/\b(?:escape (?:from )?(?:my |the )?(?:daily routine|everyday stress|reality)|get away from everything|tron khoi ap luc)\b/,
 [[/\b(?:get away from everything|escape (?:from )?reality)\b/i,'get away from it all']], 'Khi rời nhịp sinh hoạt thường ngày, em để ý đến điều gì hơn?',time);
add('take my mind off things','teɪk maɪ maɪnd ɒf θɪŋz','tạm quên chuyện đang lo','Nếu muốn nêu rõ nỗi lo, thay “things” bằng việc cụ thể em vừa nói đến.',
 /(?:take|takes|taking|took) my mind off things/,/\b(?:stop worrying for a while|forget about everything for a while|quen di moi chuyen)\b/,
 [[/\b(?:stop worrying|forget about everything) for a while\b/i,'take my mind off things']], 'Lúc tạm quên những lo lắng ấy, em tập trung vào điều gì?', 'What do you find yourself thinking about instead?');
add('my favourite pastime','maɪ ˈfeɪvərɪt ˈpɑːstaɪm','thú vui em thích nhất','Dùng “my favourite pastime” khi đây là việc em thích nhất lúc rảnh.',
 /my favou?rite pastime/,/\b(?:my favou?rite (?:hobby|free time activity)|so thich lon nhat)\b/,
 [[/\bmy favou?rite (?:hobby|free[- ]time activity)\b/i,'my favourite pastime']], 'Lần gần nhất em làm việc đó có khoảnh khắc nào đáng nhớ?',detail,1);
add('give me a sense of freedom','ɡɪv mi ə sens əv ˈfriːdəm','cho em cảm giác tự do','Dùng “gives” với chủ ngữ số ít như “cycling”.',
 /(?:give|gives|gave|giving) me a sense of freedom/,/\b(?:makes? me feel free|i feel free|cam thay tu do)\b/,
 [[/\bmake(s?) me feel free\b/i,'give$1 me a sense of freedom']], 'Khi ấy em được tự quyết điều gì mà bình thường khó làm được?',time);
add('feel closer to','fiːl ˈkləʊsə tə','cảm thấy gần gũi hơn với','Sau “to”, nêu người mà em cảm thấy gắn bó hơn.',
 /(?:feel|feels|felt|feeling) closer to/,/\b(?:feel more connected to|feel more close to|gan gui hon voi|gan ket hon voi)\b/,
 [[/\bfeel (?:more connected|more close) to\b/i,'feel closer to']], 'Em nhớ một lần trò chuyện hoặc làm gì cùng nhau khiến hai người gần gũi hơn không?',detail,3);
add('a low-cost hobby','ə ˌləʊ kɒst ˈhɒbi','một sở thích ít tốn kém','Dùng “a low-cost hobby” để nói về chi phí của sở thích.',
 /(?:a )?low cost hobb(?:y|ies)/,/\b(?:its (?:really |quite |very )?(?:cheap|inexpensive|affordable)|it is (?:cheap|inexpensive|affordable)|(?:a cheap|an inexpensive) hobby|doesnt cost much|it ton kem|re tien|chi phi thap)\b/,
 [[/\b(?:a cheap|an inexpensive) hobby\b/i,'a low-cost hobby'],[/\b(it['’]s|it is) (?:cheap|inexpensive|affordable)(?=[.,!?]|$)/i,'$1 a low-cost hobby']], 'Vì sao chi phí lại quan trọng khi em chọn sở thích này?',cost,3);
add('put me at ease','pʊt mi ət iːz','khiến em cảm thấy thoải mái, bớt lo','Dùng “puts me at ease” với chủ ngữ số ít.',
 /put(?:s|ting)? me at ease/,/\b(?:makes? me feel (?:at ease|less nervous)|calms? me down|giup em binh tinh|khien em bot lo)\b/,
 [[/\b(?:make(s?) me feel (?:at ease|less nervous)|calm(s?) me down)\b/i,'put$1$2 me at ease']], 'Em nhận ra mình đã bớt căng thẳng qua dấu hiệu nào?',detail,3);
add('a chance to socialise','ə tʃɑːns tə ˈsəʊʃəlaɪz','cơ hội giao lưu','“Socialise” cũng có thể viết là “socialize”.',
 /(?:a |the )?chance to sociali[sz]e/,/\b(?:a chance to meet (?:new )?people|opportunity to meet new people|to make new friends|meet new people|ket ban moi)\b/,
 [[/\ba chance to meet (?:new )?people\b/i,'a chance to socialise']], 'Lần gần đây nhất em gặp người mới trong hoàn cảnh nào?',detail,2);
add('get to know','ɡet tə nəʊ','dần hiểu rõ hơn về ai đó','Đặt người em muốn tìm hiểu sau “get to know”.',
 /(?:get|gets|got|getting) to know/,/\b(?:learn more about (?:my|our|him|her|them)|understand (?:my friends|them|him|her) better|hieu ban be hon)\b/,
 [[/\bunderstand (my friends|them|him|her) better\b/i,'get to know $1 better']], 'Em đã biết thêm điều gì về người ấy?',people);
add('for fun','fə fʌn','để giải trí, vì thấy vui','Có thể thêm “just” trước “for fun” để nhấn mạnh em chỉ làm vì vui.',
 /(?:just )?for fun/,/\b(?:because (?:its|it is|they are|its really|it seems|it looks) (?:a lot of )?fun|because i enjoy it|because i like it|chi de giai tri|vi no vui)\b/,
 [[/\bbecause (?:it['’]s|it is) (?:a lot of )?fun(?=[,.!?]|$)/i,'for fun']], 'Phần nào làm em thấy vui nhất?', 'Which part of it do you find the most fun?',1);
add('a welcome break','ə ˈwelkəm breɪk','khoảng nghỉ dễ chịu','Nêu việc em tạm ngưng sau “a welcome break from”.',
 /a welcome break/,/\b(?:a nice break|a much needed break|a good break from|a pleasant break|khoang nghi de chiu)\b/,
 [[/\ba (?:nice|pleasant|much[- ]needed) break\b/i,'a welcome break']], 'Sau khoảng nghỉ ấy, em thấy mình quay lại công việc ra sao?', 'How do you usually feel afterwards?');
export const personal=list;
