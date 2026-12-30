// A cue is a possible way to extend the learner's own idea. No generated
// detail is a record of what the learner actually said. Keep expressions,
// pronunciation, accepted variants and spoken examples together.
const topics=[];
function option(term,ipa,meaning,tip,cue,end,forms,signal){
  return {term,ipa:'/'+ipa+'/',meaning,tip,cue,end,example:end,
    forms:new RegExp('\\b(?:'+(forms?.source||term)+')\\b'),signal};
}
function group(pattern,activity,vi,items){
  topics.push({pattern:new RegExp('\\b(?:'+pattern.source+')\\b','g'),activity,vi,items});
}
group(/walk(?:ing)? (?:my |our |the |a )?(?:pet )?(?:dogs?|pupp(?:y|ies))|tak(?:e|ing) (?:my |our |the |a )?(?:dogs?|puppy) (?:out|for a walk)|(?:di )?(?:dan|dat|dua) (?:con )?(?:cho|cun)(?: di)? (?:dao|choi|bo)/,
  'walking my dog','dắt chó đi dạo',[
  option('stretch my legs','stretʃ maɪ leɡz','đi lại cho đỡ mỏi chân','Đổi “my” theo người nói.','Nối việc dắt chó đi dạo với cảm giác sau nhiều giờ ngồi học.',
    'It gives me a chance to stretch my legs after sitting at a desk for hours.',/stretch(?:es|ed|ing)? (?:my|your|our|their|his|her) legs/,/desk|sit|sitting|class|ngoi/),
  option('take the long way home','teɪk ðə lɒŋ weɪ həʊm','đi đường vòng về nhà','Dùng “home” ngay sau “way”.','Nếu có thời gian, em có chọn đường xa hơn để đi dạo lâu hơn không?',
    'When I have time, I take the long way home so we can stay out a little longer.',/(?:take|takes|took|taken|taking) the long way home/,/route|longer|park|cong vien/),
  option('sniff around','snɪf əˈraʊnd','đánh hơi xung quanh','Sau “let” dùng tân ngữ và động từ nguyên mẫu.','Kể một hành động dễ nhận thấy của chú chó khi đi dạo.',
    'I like to stop and give the dog a chance to sniff around.',/sniff(?:s|ed|ing)? around/,/smell|sniff|nose|ngui/)
]);
group(/(?:play(?:ing)? with|feed(?:ing)?|tak(?:e|ing) care of|look(?:ing)? after|brush(?:ing)?) (?:my |our |the )?(?:pet |little )?(?:pets?|cats?|dogs?|kittens?|pupp(?:y|ies))|(?:choi voi|cham soc) (?:con |me |chu )?(?:meo|cun|thu cung)|cho (?:con |chu )?(?:meo|cun|cho) an|(?:cham soc|choi voi) (?:con )?cho|cho cho an/,
  'spending time with my pet','dành thời gian cho thú cưng',[
  option('keep me company','kiːp mi ˈkʌmpəni','ở bên cho tôi đỡ cô đơn','Có thể đổi “me” thành “us” hoặc “them”.','Tả cảm giác có thú cưng ở bên khi em ở nhà.',
    'It’s nice to have a pet to keep me company when the house is quiet.',/(?:keep|keeps|kept|keeping) (?:me|us|them|him|her) company/,/lonely|alone|mot minh/),
  option('pick up on','pɪk ʌp ɒn','nhận ra những dấu hiệu nhỏ','Sau “on” nêu dấu hiệu em nhận ra.','Em nhìn vào đâu để biết thú cưng muốn gì?',
    'I’m learning to pick up on little signs that my pet wants attention.',/pick(?:s|ed|ing)? up on/,/notice|sign|attention/),
  option('stick to a routine','stɪk tu ə ruːˈtiːn','duy trì một nếp sinh hoạt','“To” ở đây là giới từ, theo sau là danh từ.','Kể về trách nhiệm hằng ngày khi chăm thú cưng.',
    'Looking after a pet helps me stick to a routine, even on busy days.',/(?:stick|sticks|stuck|sticking) to (?:a|my|our) routine/,/feed|every day|daily|cho an/)
]);
group(/(?:go(?:ing)?|head(?:ing)?) to (?:the |a )?gym|(?:work|working) out(?= (?:to|at|with|for|after|before|every|on)|$)|(?:train(?:ing)?|exercis(?:e|ing)|work(?:ing)? out|lift(?:ing)? weights) (?:at|in) (?:the |a |my )?gym|lift(?:ing)? weights|weight(?:lifting| training)|strength training|(?:tap|di tap) (?:gym|ta|the hinh)|^(?:the )?gym$/,
  'working out','tập luyện thể lực',[
  option('build up my strength','bɪld ʌp maɪ streŋθ','tăng dần sức mạnh','Có thể bỏ “my” khi nói chung về sức mạnh.','Nói về thay đổi em muốn thấy khi tập đều.',
    'I like being able to build up my strength a little at a time.',/(?:build|builds|built|building) up (?:my |your |our )?strength/,/strong|strength|muscle|co bap/),
  option('keep track of','kiːp træk əv','theo dõi sát','Nêu thứ em theo dõi ngay sau “of”.','Em nhận ra mình tiến bộ bằng cách nào?',
    'I can keep track of my progress by comparing what I can do now with what I could do a month ago.',/(?:keep|keeps|kept|keeping) track of/,/progress|record|reps|kilos?|kg|tien bo/),
  option('stick with it','stɪk wɪð ɪt','kiên trì với việc đang làm','“It” chỉ thói quen tập luyện vừa nhắc tới.','Điều gì giúp em tiếp tục tập kể cả khi bận?',
    'It’s easier to stick with it when I have a clear goal for each session.',/(?:stick|sticks|stuck|sticking) with it/,/motivat|regular|consistent|busy|deu dan/)
]);
group(/(?:fix(?:ing)?|repair(?:ing)?|tinker(?:ing)? with|restor(?:e|ing)|tak(?:e|ing) apart) (?:my |our |an? |the |old |broken |vintage |electronic ){0,4}(?:radios?|computers?|laptops?|phones?|gadgets?|electronics|clocks?|watches|toys?|bikes?|bicycles?|devices?|engines?|keyboards?|speakers?)|(?:sua|thao lap) (?:chua )?(?:dien thoai|may tinh|radio|xe dap|do dien tu|loa)/,
  'fixing things','sửa đồ',[
  option('figure out','ˈfɪɡə aʊt','tìm ra sau khi suy nghĩ','Dùng “figure out why” hoặc “figure out what” trước một mệnh đề.','Kể khâu khiến em phải suy nghĩ nhiều nhất khi sửa đồ.',
    'The tricky part is trying to figure out what went wrong in the first place.',/figur(?:e|es|ed|ing) out/,/problem|wrong|broken|fault|hong/),
  option('trial and error','ˌtraɪəl ən ˈerə','quá trình thử và rút kinh nghiệm','Nói “by trial and error” để chỉ cách học.','Nếu em tự học sửa đồ, giải thích cách em xử lý khi lần đầu chưa thành công.',
    'Sometimes I have to learn by trial and error before I find a solution.',undefined,/learn|taught|mistake|tu hoc/),
  option('get it working','ɡet ɪt ˈwɜːkɪŋ','làm cho nó hoạt động được','Có thể thay “it” bằng tên món đồ cụ thể.','Tả khoảnh khắc món đồ hoạt động trở lại.',
    'The best part is that moment when I finally get it working again.',/(?:get|gets|got|getting) it working/,/finally|again|reward|satisf/)
]);
group(/collect(?:ing)? (?:old |rare |postage |foreign |vintage |trading |football |baseball |train |bus |action |toy |model |vinyl ){0,3}(?:stamps|coins|postcards|cards|tickets|figures|figurines|toys|albums|records|books|cars|keychains|stickers|shells|seashells|banknotes|badges|comics|sneakers|photocards|magnets)|suu tam (?:tem|tien|dong xu|vo so|mo hinh|the|truyen|buu thiep|dia nhac)/,
  'adding to my collection','bổ sung vào bộ sưu tập',[
  option('come across','kʌm əˈkrɒs','tình cờ bắt gặp','Theo sau là thứ em vô tình tìm thấy.','Kể cảm giác tình cờ tìm thấy món còn thiếu.',
    'I love it when I come across something I haven’t got in my collection yet.',/(?:come|comes|came|coming) across/,/find|found|rare|hiem/),
  option('sort by','sɔːt baɪ','sắp xếp theo tiêu chí','Có thể đặt “them” giữa “sort” và “by”.','Em sắp xếp bộ sưu tập theo tiêu chí nào?',
    'One way to organise my collection is to sort everything by date.',/sort(?:s|ed|ing)?(?: it| them| everything| the items)? by/,/year|date|organis|organiz|sap xep/),
  option('stand out','stænd aʊt','nổi bật','Dùng “stand out from” khi so sánh với các món còn lại.','Giải thích vì sao một món lại đáng nhớ hơn những món khác.',
    'For me, the story behind a particular item can make it stand out.',/(?:stand|stands|stood|standing) out/,/special|unique|story|ki niem/)
]);
group(/volunteer(?:ing)?(?: at| with| for| to help| work| on)?|(?:do|doing) (?:some )?(?:charity|voluntary) work|(?:lam|di|tham gia) (?:cong tac |hoat dong )?(?:tinh nguyen|tu thien|thien nguyen)/,
  'volunteering','làm tình nguyện',[
  option('make a difference','meɪk ə ˈdɪfrəns','tạo ra thay đổi có ích','Dùng “to” khi nói thay đổi đó có ích cho ai.','Chọn một việc nhỏ rồi giải thích ai được giúp đỡ.',
    'It’s a chance to see how even a small job can make a difference to someone else.',/(?:make|makes|made|making) a (?:real |big )?difference/,/help|support|giup/),
  option('pitch in','pɪtʃ ɪn','chung tay làm việc','Dùng “pitch in with” trước tên công việc.','Nếu em làm cùng một nhóm, kể cách mọi người chia nhau công việc.',
    'When we all pitch in, we can get a lot more done in a short time.',/pitch(?:es|ed|ing)? in/,/group|team|friends|nhom/),
  option('give back to','ɡɪv bæk tuː','đóng góp lại cho','Sau “to” nêu cộng đồng hoặc tổ chức.','Giải thích lý do em dành thời gian cho việc tình nguyện.',
    'It’s a practical way for me to give back to the community.',/(?:give|gives|gave|given|giving) back to/,/community|local|cong dong/)
]);
group(/help(?:ing)? (?:my |our )?(?:parents|mom|mum|mother|dad|father|family) (?:out )?(?:at|in) (?:a |the |my |our |their |family ){1,3}(?:cafe|shop|restaurant|bakery|store)|work(?:ing)? (?:part time|(?:at|in) (?:a |the |my |our |family ){1,3}(?:cafe|shop|restaurant|bakery|store))|(?:have|got|do|doing) a part time job|(?:di )?lam (?:them|ban thoi gian|part time|o quan)/,
  'working part-time','đi làm thêm',[
  option('juggle work and school','ˈdʒʌɡəl wɜːk ən skuːl','xoay xở giữa việc làm và việc học','Dùng “juggle A and B” để nói về hai trách nhiệm.','Nêu cách em cân bằng lịch làm và bài tập.',
    'I have to plan my week carefully to juggle work and school.',/juggl(?:e|es|ed|ing) (?:work and school|school and work)/,/study|homework|busy|schedule|bai tap/),
  option('earn my own money','ɜːn maɪ əʊn ˈmʌni','tự kiếm tiền','“Own” nhấn mạnh em tự kiếm ra tiền.','Nếu được trả lương, kể cảm giác tự trang trải một khoản nhỏ.',
    'It feels good to earn my own money and decide how to spend it.',/earn(?:s|ed|ing)? (?:my|your|their|our|his|her) own money/,/pay|salary|money|income|tien/),
  option('deal with customers','diːl wɪð ˈkʌstəməz','tiếp xúc và xử lý yêu cầu của khách','“Deal” có dạng quá khứ là “dealt”.','Nếu em tiếp xúc với khách, công việc đó rèn cho em kỹ năng gì?',
    'Learning to deal with customers has made me more confident when speaking to strangers.',/(?:deal|deals|dealt|dealing) with (?:different )?customers/,/shop|cafe|customer|restaurant|store|khach/)
]);
group(/(?:do(?:ing)?|help(?:ing)?(?: (?:my |our )?(?:m[uo]m|mother|father|dad|parents|family|sister|brother))?(?: with)?) (?:the |some |my |our |household ){0,3}(?:housework|chores|laundry|dishes|washing up)|help(?:ing)? (?:out )?(?:around|round) the house|(?:wash(?:ing)? (?:the |my )?dishes|clean(?:ing)? (?:my room|the house))|(?:lam|phu|don dep|giup) (?:bo me |ba me |me )?(?:lam )?(?:viec nha|nha cua)|(?:rua (?:chen|bat)|quet nha|lau nha|don (?:phong|nha))/,
  'doing household chores','làm việc nhà',[
  option('do my share','duː maɪ ʃeə','làm phần việc của mình','Dùng “my share of” trước tên công việc.','Nếu em sống cùng gia đình, việc em làm giúp chia sẻ trách nhiệm thế nào?',
    'I try to do my share so the work doesn’t all fall on one person.',/(?:do|doing|did|done|does) (?:my|your|his|her|our|their) share/,/mom|dad|parents|family|mum|mother|father|bo me|ba me/),
  option('get it out of the way','ɡet ɪt aʊt əv ðə weɪ','làm cho xong để rảnh tay','“It” chỉ việc em muốn hoàn thành sớm.','Giải thích vì sao em chọn làm việc nhà trước khi nghỉ.',
    'I like to get it out of the way early so I can enjoy the rest of the day.',/(?:get|got|getting|gets) it out of the way/,/early|first|before|truoc/),
  option('pile up','paɪl ʌp','dồn lại ngày càng nhiều','Dùng “let” với “chores pile up” để nói về việc để công việc dồn lại.','Nếu để mọi việc đến cuối tuần mới làm thì sao?',
    'If I let the chores pile up, I end up spending much longer on them.',/pil(?:e|es|ed|ing) up/,/time|later|long|busy/)
]);
group(/tutor(?:ing)? (?:a |some |my |younger |little |primary |school |other ){0,4}(?:students?|pupils?|kids?|children|brothers?|sisters?|friends?|cousins?|classmates?)|help(?:ing)? (?:my |younger |little ){0,3}(?:sister|brother|friends?|classmates?) (?:with (?:her |his |their |some |the )?(?:maths?|english|homework|lessons?|assignments?|schoolwork)|do (?:her |his |their )?homework|study|learn)|(?:day kem|lam gia su|day em hoc|kem em hoc|chi bai cho)/,
  'tutoring others','hướng dẫn người khác học',[
  option('break it down','breɪk ɪt daʊn','chia vấn đề thành các bước nhỏ','Nói “break it down into” rồi nêu các phần hoặc bước.','Em xử lý thế nào nếu người học thấy một bài quá khó?',
    'If a problem looks complicated, I break it down into smaller steps.',/(?:break|breaks|breaking|broke|broken) it down/,/hard|difficult|math|problems?|toan|kho/),
  option('get the point across','ɡet ðə pɔɪnt əˈkrɒs','truyền đạt rõ ý','Có thể thay “the point” bằng “my point”.','Một ví dụ cụ thể có thể giúp người học hiểu nhanh hơn ra sao?',
    'A simple example sometimes helps me get the point across better than a long explanation.',/(?:get|gets|getting|got) (?:the|my) point across/,/example|explain|giai thich/),
  option('spot mistakes','spɒt mɪˈsteɪks','nhận ra lỗi sai','“Spot” ở đây là động từ, theo sau là điều em nhận thấy.','Kể cách em giúp người học tự tìm ra lỗi.',
    'I try to help them spot mistakes on their own before I offer a hint.',/spot(?:s|ted|ting)? (?:their |my |the )?mistakes/,/mistake|error|sai/)
]);
group(/(?:do(?:ing)?|finish(?:ing)?|start(?:ing)?|work(?:ing)? on) (?:my |some |the |our |maths? |english |school ){0,3}(?:assignments?|homework|schoolwork)|(?:study|studying|revise|revising) (?:for |my |the |an? |english |maths? |final |upcoming ){0,4}(?:test|exam|quiz|english|maths?|ielts|biology|history|chemistry|physics|lessons?)s?|review(?:ing)? (?:class notes|my notes|my lessons)|^(?:homework|study|studying|revision)$|(?:lam (?:bai tap|bai ve nha)|on (?:bai|thi)|hoc (?:bai|tieng anh|toan|ielts))/,
  'studying','học bài',[
  option('go over','ɡəʊ ˈəʊvə','xem lại, ôn lại','Theo sau là nội dung em xem lại.','Em làm gì với những phần trên lớp em còn chưa hiểu?',
    'I go over the parts I found confusing while the lesson is still fresh in my mind.',/(?:go|goes|going|went|gone) over/,/notes|remember|review|lessons?|on bai/),
  option('work through','wɜːk θruː','làm lần lượt từng phần','Dùng với “a set of questions” hoặc “a problem”.','Nếu em ôn kiểm tra, em tìm ra phần cần ôn thêm bằng cách nào?',
    'I work through a few practice questions to see where I still need help.',/work(?:s|ing|ed)? through/,/exams?|tests?|quiz|practice|ielts|maths?|thi|toan/),
  option('stay on top of','steɪ ɒn tɒp əv','theo kịp và kiểm soát tốt','Sau “of” nêu lượng việc hoặc bài tập.','Giải thích vì sao em cố gắng hoàn thành một phần bài mỗi ngày.',
    'Doing a little each day makes it easier to stay on top of my schoolwork.',/stay(?:s|ed|ing)? on top of/,/busy|time|deadlines?|assignments?|homework|bai tap/)
]);
group(/(?:scroll(?:ing)?|brows(?:e|ing)|check(?:ing)?|us(?:e|ing)|go(?:ing)?|spend(?:ing)? (?:time|hours)) (?:through |on |my |the |social media ){0,3}(?:tiktok|instagram|facebook|social media|reels|news ?feed|feed|shorts)|(?:watch(?:ing)? (?:short )?(?:videos?|reels|clips) on (?:tiktok|instagram|facebook))|luot (?:tiktok|mang xa hoi|instagram|facebook|reels)|^(?:social media|tiktok|instagram|facebook)$/,
  'browsing social media','lướt mạng xã hội',[
  option('scroll through','skrəʊl θruː','lướt qua nội dung trên màn hình','“Scroll through” đi với “my feed” hoặc “the comments”.','Em thường dừng lại xem kỹ nội dung nào khi lướt?',
    'As I scroll through my feed, I’m more likely to stop for a short clip than a long post.',/scroll(?:s|ed|ing)? through/,/videos?|clips?|reels|shorts/),
  option('keep up with','kiːp ʌp wɪð','theo kịp tin tức về','Thêm người hoặc xu hướng sau “with”.','Nếu em theo dõi bạn bè, mạng xã hội giúp em biết điều gì?',
    'It’s a quick way to keep up with what my friends are doing.',/(?:keep|keeps|keeping|kept) up with/,/friends?|news|updates?|ban be/),
  option('get carried away','ɡet ˌkærid əˈweɪ','mải mê quá đà','Giữ “carried” ở dạng phân từ sau “get”.','Nếu em từng lướt lâu hơn dự định, giải thích vì sao khó dừng.',
    'It’s easy to get carried away when there’s always another post to look at.',/(?:get|gets|got|getting) carried away/,/time|hours?|minutes?|addict|long|gio|phut/)
]);
group(/(?:shop|shopping|browse|browsing|buy(?:ing)? (?:things|clothes|stuff)) (?:online|on (?:shopee|lazada|amazon|tiktok shop))|online shopping|(?:mua sam|mua do|mua hang|san sale) (?:online|tren mang|truc tuyen|tren shopee)|luot shopee/,
  'shopping online','mua sắm trực tuyến',[
  option('compare prices','kəmˈpeə ˈpraɪsɪz','so sánh giá','Dùng “across” để nói về nhiều cửa hàng.','Mua online giúp em chọn chỗ mua như thế nào?',
    'I can compare prices across several shops without leaving the house.',/compar(?:e|es|ed|ing) prices/,/money|cheap|save|price|gia/),
  option('check the reviews','tʃek ðə rɪˈvjuːz','xem đánh giá của người mua','Nói “reviews of” khi nêu sản phẩm cụ thể.','Nếu em còn phân vân, thông tin nào từ người mua trước hữu ích nhất?',
    'I check the reviews to see whether the item actually looks like the photos.',/check(?:s|ed|ing)? (?:the |customer |online )?reviews/,/photos?|quality|reviews|chat luong/),
  option('an impulse buy','ən ˈɪmpʌls baɪ','món đồ mua ngẫu hứng','“Buy” ở đây là danh từ đếm được.','Nêu một cách để tránh mua thứ em chưa thật sự cần.',
    'Leaving something in my basket overnight can help me avoid an impulse buy.',/(?:an )?impulse buys?/,/avoid|spend|budget|cart|basket/)
]);
group(/(?:ride|riding) (?:my |a |the |road |mountain |fixed gear ){0,3}(?:bike|bicycle|fixie)|go(?:ing)? (?:for a bike ride|biking|cycling)|(?:i |we |usually |often |enjoy |like |love )cycl(?:e|ing)|(?:cycling|biking) (?:with|around|in|to|at|on|along)|^cycling$|(?:di |chay )?dap xe|di xe dap/,
  'cycling','đạp xe',[
  option('take a detour','teɪk ə ˈdiːtʊə','đi vòng qua đường khác','Có thể nói “take a short detour” khi chỉ đi vòng một đoạn.','Nếu em không vội, đường vòng cho em cơ hội khám phá điều gì?',
    'If I have time, I can take a detour and explore a street I’ve never been down before.',/(?:take|takes|taking|took|taken) a (?:short )?detour/,/route|roads?|streets?|explor|duong/),
  option('build up stamina','bɪld ʌp ˈstæmɪnə','tăng dần sức bền','“Stamina” là danh từ không đếm được.','Em muốn quãng đường hoặc thời gian đạp xe thay đổi ra sao?',
    'I can build up stamina by gradually going a little further on each ride.',/(?:build|builds|building|built) up (?:my )?stamina/,/long|distance|km|exercise|health|fit|suc khoe/),
  option('keep pace with','kiːp peɪs wɪð','theo kịp tốc độ của','Theo sau “with” là người em muốn theo kịp.','Nếu em đạp xe cùng người khác, nhịp độ của nhóm ảnh hưởng đến em ra sao?',
    'Riding in a group gives me a reason to try to keep pace with the others.',/(?:keep|keeps|keeping|kept) pace with/,/friends?|group|team|together|ban be|nhom/)
]);
group(/(?:bake|baking) (?:some |my |homemade |a |chocolate ){0,2}(?:bread|cakes?|muffins?|cookies|biscuits|desserts?|pastries|brownies)|(?:enjoy|love|like|go|do some|into|i|we|usually|often) (?:baking|bake)|^baking$|(?:lam|nuong) banh/,
  'baking','làm bánh',[
  option('from scratch','frəm skrætʃ','tự làm từ những nguyên liệu cơ bản','Nói “make something from scratch”.','Nếu tự chuẩn bị nguyên liệu, em có thể điều chỉnh hương vị theo ý mình ra sao?',
    'Making something from scratch means I can decide exactly what goes into it.',undefined,/homemade|ingredients?|flour|tu lam/),
  option('turn out','tɜːn aʊt','có kết quả như thế nào','Dùng “turn out” với tính từ hoặc “how” ở đầu mệnh đề.','Kể cảm giác chờ xem mẻ bánh sẽ ra sao.',
    'I’m always curious to see how the next batch will turn out.',/turn(?:s|ing|ed)? out/,/batch|oven|bread|cake|cookies/),
  option('get the balance right','ɡet ðə ˈbæləns raɪt','tìm được sự cân bằng vừa ý','Thêm “between A and B” để chỉ hai yếu tố.','Nêu hai yếu tố em phải cân nhắc khi thử công thức mới.',
    'It can take a few tries to get the balance right between flavour and texture.',/(?:get|gets|getting|got) the balance right/,/taste|sweet|flavour|flavor|recipe|texture|cong thuc/)
]);
group(/gardening|(?:grow(?:ing)?|water(?:ing)?|look(?:ing)? after|tak(?:e|ing) care of) (?:my |our |some |the |indoor |potted ){0,3}(?:plants?|flowers?|herbs|vegetables|tomatoes|roses|trees)|(?:lam vuon|trong (?:cay|hoa|rau)|tuoi (?:cay|hoa)|cham soc cay)/,
  'looking after plants','chăm sóc cây',[
  option('keep an eye on','kiːp ən aɪ ɒn','chú ý theo dõi','Theo sau “on” nêu dấu hiệu em theo dõi.','Em dựa vào đâu để biết đã đến lúc tưới cây?',
    'I keep an eye on the soil to see when the plants need water.',/(?:keep|keeps|keeping|kept) an eye on/,/water|soil|tuoi/),
  option('new shoots','njuː ʃuːts','những chồi non','“Shoot” là chồi cây, khác với “root” là rễ.','Nêu một dấu hiệu nhỏ cho thấy công sức của em có kết quả.',
    'Seeing new shoots appear makes all that waiting worthwhile.',/new shoots?/,/grow|growth|progress|trong/),
  option('get my hands dirty','ɡet maɪ hændz ˈdɜːti','tự tay làm việc dù lấm bẩn','Đổi “my” theo chủ thể của câu.','Tả cảm giác tự tay chăm cây thay vì ngồi trong nhà.',
    'I don’t mind having to get my hands dirty if it means seeing something grow.',/(?:get|gets|getting|got) (?:my|your|their|our) hands dirty/,/garden|outdoor|vuon/)
]);
group(/crochet(?:ing)?|knit(?:ting)?|embroid(?:er|ery|ering)|sew(?:ing)?|moc len|dan len|theu (?:tranh|hoa)/,
  'doing needlework','làm đồ thủ công bằng kim và chỉ hoặc len',[
  option('one stitch at a time','wʌn stɪtʃ ət ə taɪm','từng mũi một','Thay “stitch” bằng đơn vị phù hợp để nói làm từng chút một.','Vì sao một động tác nhỏ lặp lại lại dễ khiến em tập trung?',
    'Working one stitch at a time gives me something simple to focus on.',undefined,/focus|quiet|relax|stress|tap trung/),
  option('follow a pattern','ˈfɒləʊ ə ˈpætən','làm theo mẫu hướng dẫn','“Pattern” ở đây là mẫu hướng dẫn làm sản phẩm.','Nếu làm theo mẫu, khâu nào em cần để ý nhất?',
    'When I follow a pattern, I have to pay attention to every little detail.',/follow(?:s|ed|ing)? (?:a|the) pattern/,/pattern|tutorial|learn|mau/),
  option('take shape','teɪk ʃeɪp','dần thành hình','Đặt vật đang thành hình làm chủ ngữ.','Tả khoảnh khắc em bắt đầu nhìn ra hình dáng sản phẩm.',
    'My favourite part is seeing the design slowly take shape.',/(?:take|takes|taking|took|taken) shape/,/gift|scarf|hat|design|qua/)
]);
group(/(?:go|going|meet|meeting|hang out|hanging out|sit|sitting|study|studying|read|reading|chat|chatting|work|working) (?:with (?:my |some )?(?:friends?|classmates?) )?(?:to |at |in |out at )(?:my |our |favourite |favorite |a |the |local |quiet |nearby ){0,4}(?:cafes?|coffee shops?)|(?:go|going|meet|meeting) (?:out )?for (?:a )?coffee|(?:di|ngoi|ra) (?:quan )?(?:ca phe|ca fe|cafe|caphe)/,
  'spending time at a café','dành thời gian ở quán cà phê',[
  option('a change of scenery','ə tʃeɪndʒ əv ˈsiːnəri','sự thay đổi không gian','“Scenery” không đếm được. Dùng “a” trước “change”.','So sánh cảm giác ngồi ở quán với ở nhà.',
    'Sometimes a change of scenery is all I need after spending hours indoors.',undefined,/home|different|indoor|nha/),
  option('background noise','ˈbækɡraʊnd nɔɪz','âm thanh xung quanh','Nói “a bit of background noise” khi âm thanh không quá lớn.','Nếu em học ở quán, tiếng động xung quanh ảnh hưởng đến em thế nào?',
    'A little background noise can actually make it easier for me to concentrate.',undefined,/study|studying|read|focus|homework|hoc bai/),
  option('have a proper chat','hæv ə ˈprɒpə tʃæt','trò chuyện một cách thoải mái, trọn vẹn','Có thể thêm “with” và người cùng trò chuyện.','Nếu em gặp bạn bè ở quán, điều gì khiến cuộc trò chuyện ở đó khác với nhắn tin?',
    'We can have a proper chat without rushing off to our next class.',/(?:have|has|had|having) a proper chat/,/friends?|classmates?|together|ban be|voi ban/)
]);
group(/(?:take|taking|shoot|shooting|snap|snapping) (?:some |a |lots of |my |street |landscape |portrait |nature |pet |food ){0,3}(?:photos?|pictures?|photographs?|portraits?)|photography|chup (?:anh|hinh)/,
  'taking photos','chụp ảnh',[
  option('frame a shot','freɪm ə ʃɒt','căn bố cục ảnh','Dùng “frame” như một động từ.','Thử giải thích cách em chọn thứ xuất hiện trong bức ảnh.',
    'I like deciding what to leave out when I frame a shot.',/fram(?:e|es|ed|ing) (?:a|the|my) shot/,/street|nature|landscape|city|scenery/),
  option('natural light','ˈnætʃərəl laɪt','ánh sáng tự nhiên','Dùng “in natural light” để nói về điều kiện chụp.','Ánh sáng thay đổi điều gì khi chụp cùng một cảnh?',
    'It’s interesting to see how different the same scene can look as the natural light changes.',undefined,/light|sunrise|sunset|sunny|sunshine|anh sang|hoang hon/),
  option('capture a moment','ˈkæptʃə ə ˈməʊmənt','ghi lại một khoảnh khắc','Có thể thêm tính từ trước “moment”.','Nếu chụp người, giải thích vì sao em thích ảnh tự nhiên.',
    'A photo can capture a moment that would be hard to put into words.',/captur(?:e|es|ing|ed) (?:a|the) (?:special |funny |quiet )?moment/,/friends?|family|people|memories|portrait|gia dinh|ban be/)
]);
export const activityWords=topics.flatMap(t=>t.items);

function normalise(s){
  return s.toLowerCase().normalize('NFC').replace(/đ/g,'d').normalize('NFD')
    .replace(/\p{M}/gu,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
}
const deny=/\b(?:not|never|hardly|no longer|cannot|cant|dont|didnt|wont|avoid|hate|dislike|stopped|quit|rather than|instead of|without|used to|khong|ko|chua|chang|ghet|thay vi|da bo)\b(?: \w+){0,7}$/;
const indirect=/\b(?:watch(?:ing)?|read(?:ing)?|see|seeing|hear|heard|talk(?:ing)? about|learn(?:ing)? about|xem|doc ve|nghe ve|videos? (?:about|of|on)|shows? about|podcasts? about|before|after|truoc khi|sau khi|to avoid|so i can|because of|want to try|want to start|id like to try)\b(?: (?:some|a|the|short|fun|online|somebody|people|my|a few|clips?|videos?|shows?|lessons?|courses?|how|to|on|about|of|i|do|doing|finish|finishing|watching|at|youtube|ve|cach|di|em|toi|minh|nhung|nguoi|khac)){0,9}$/;
const mainHobby=/\b(?:play(?:ing)? (?:the |a )?(?:guitar|piano|games?|chess|sports?|badminton|basketball|football|soccer|tennis|volleyball)|read(?:ing)? (?:a |some )?(?:books?|novels?|comics?|manga)|listen(?:ing)? to (?:music|podcasts?)|watch(?:ing)? (?:some |a )?(?:tv|films?|movies?)|(?:take|taking) a nap|sleep(?:ing)?|choi (?:game|cau long)|da bong|doc sach|nghe nhac|xem phim|di ngu)\b/;
function blocked(prefix){
  const clause=prefix.split(/\b(?:but|however|instead i|nhung|actually|i prefer|i usually|i like to|i enjoy|i often)\b/).at(-1).trim();
  return deny.test(clause)||indirect.test(prefix)||/\bprefer (?:\w+ ){1,8}to$/.test(prefix)||
    /\b(?:mom|mum|dad|father|mother|sister|brother|friend|he|she|they) (?:usually |also |really )?(?:likes?|loves?|enjoys?|prefers?|is|are|goes|does|wants? to|starts?|started|doesnt like)$/.test(prefix)||
    /\b(?:have no time for|no time to|no time for|would rather not|would love to try|wish i could|not enough time for|khong co thoi gian)\b(?: \w+){0,3}$/.test(prefix);
}
function label(topic,match){
  if(topic.activity==='fixing things'){
    const subjects={'dien thoai':'phones','may tinh':'computers','radio':'radios','xe dap':'bikes','do dien tu':'electronics','loa':'speakers'};
    if(/^(?:sua|thao lap) /.test(match))return 'repairing '+subjects[match.replace(/^(?:sua|thao lap) (?:chua )?/,'')];
    return 'fixing '+match.replace(/^(?:fix(?:ing)?|repair(?:ing)?|tinker(?:ing)? with|restor(?:e|ing)|tak(?:e|ing) apart) /,'');
  }
  if(topic.activity==='working part-time'&&/^help/.test(match))return match.replace(/^help /,'helping ');
  if(topic.activity==='doing needlework'){
    if(/crochet|moc len/.test(match))return 'crocheting';
    if(/knit|dan len/.test(match))return 'knitting';
    if(/embroider|theu/.test(match))return 'doing embroidery';
    return 'sewing';
  }
  if(topic.activity==='adding to my collection'){
    const item=match.replace(/^collect(?:ing)? /,'');
    const names={tem:'stamps',tien:'banknotes','dong xu':'coins','vo so':'seashells','mo hinh':'models',the:'cards',truyen:'comics','buu thiep':'postcards','dia nhac':'records'};
    return 'collecting '+(names[item.replace(/^suu tam /,'')]||item);
  }
  if(topic.activity==='studying'&&/homework|bai tap|bai ve nha/.test(match))return 'doing homework';
  if(topic.activity==='spending time with my pet'){
    const pet=/cat|meo|kitten/.test(match)?'cat':/puppy|dog|cun|con cho|cho cho|voi cho/.test(match)?'dog':'pet';
    const action=/feed| an$/.test(match)?'feeding':/play|choi/.test(match)?'playing with':/brush/.test(match)?'brushing':'looking after';
    return action+' my '+pet;
  }
  if(topic.activity==='walking my dog'&&/dogs|puppies/.test(match))return /my |our /.test(match)?'walking my dogs':'walking dogs';
  if(topic.activity==='walking my dog'&&/the dog|a dog/.test(match))return 'walking '+match.match(/(?:the|a) dog/)[0];
  if(topic.activity==='spending time at a café'&&/studying|study/.test(match))return 'studying at a café';
  if(topic.activity==='doing household chores'){
    if(/rua|dishes|washing up/.test(match))return 'washing the dishes';
    if(/room|phong/.test(match))return 'cleaning my room';
    if(/laundry/.test(match))return 'doing the laundry';
  }
  return topic.activity;
}

export function activityIdeas(text,id){
  if(typeof text!=='string'||!['after','weekend'].includes(id)||text.length>4800||/[<>]|https?:/i.test(text))return null;
  const s=normalise(text);
  if(!s)return null;
  let hit=null;
  for(const topic of topics){
    for(const m of s.matchAll(topic.pattern)){
      if(hit&&m.index>=hit.index)break;
      const prefix=s.slice(0,m.index).trim();
      if(blocked(prefix))continue;
      const rest=s.slice(m.index+m[0].length).trim();
      if(/^(?:videos?|channels?|shows?|tutorials?|documentaries|podcasts?|vlogs?|isnt|is not|is something i hate|is boring|is not my thing|instead i)\b/.test(rest))continue;
      if(/^(?:i|we)? ?work(?:ing)? (?:at|in) /.test(m[0])&&/^(?:on|to study|to do)\b/.test(rest))continue;
      if(/^volunteer/.test(m[0])&&/^to (?:answer|read|speak|sing|present|play|go first)\b/.test(rest))continue;
      if(mainHobby.test(prefix)&&!deny.test(prefix.split(mainHobby)[0].trim()))continue;
      hit={topic,index:m.index,match:m[0]};break;
    }
  }
  if(!hit)return null;
  const {topic,match}=hit;
  const negativeCompany=/\b(?:alone|solo|myself|on my own|mot minh|by myself|just me)\b/.test(s);
  const items=topic.items.filter(x=>{
    if((negativeCompany||!/(?:friends?|group|team|classmates?|together|with my|with some|we |voi |ban be|nhom)/.test(s))&&['pitch in','keep pace with','have a proper chat'].includes(x.term))return false;
    if(x.term==='earn my own money'&&(/^(?:help)/.test(match)||/\b(?:unpaid|no pay|voluntary)\b/.test(s)))return false;
    if(x.term==='deal with customers'&&!/\b(?:shop|cafe|store|customers?|restaurant|bakery|quan|khach)\b/.test(s))return false;
    if(x.term==='keep up with'&&(!/\b(?:friends?|news|updates?|family|ban be|theo doi)\b/.test(s)||/\b(?:dont follow|never follow|not interested in)\b/.test(s)))return false;
    return true;
  });
  if(items.length<2)return null;
  const score=x=>(x.forms.test(s)?-4:0)+(x.signal?.test(s)?1:0);
  items.sort((a,b)=>score(b)-score(a));
  const vi=topic.activity==='working part-time'&&/^help/.test(match)?'phụ giúp gia đình':topic.vi;
  return {activity:label(topic,match),vi,items:items.map(item=>{
    if(item.term==='sniff around'&&/dogs|puppies/.test(match)){
      const end=item.end.replace('the dog a chance','the dogs a chance');
      return {...item,end,example:end};
    }
    return {...item};
  })};
}
