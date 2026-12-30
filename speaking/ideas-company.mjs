// PDF page numbers are one-based. A named companion, place or sport alone
// is not enough to infer trust, a friendship, or a reason for going there.
const people=/\b(?:friends?|budd(?:y|ies)|classmates?|teammates?|family|relatives?|parents?|siblings?|cousins?|neighbou?rs?|brothers?|sisters?|mum|mom|mother|dad|father|grand(?:parents?|ma|pa|mother|father)|together|we|both of us|ban be|ban than|chung em|tui em|bon em|chung toi|chung minh|gia dinh|bo me|ba me|anh trai|chi gai|em trai|em gai|ong ba)\b/;
const place=/\b(?:park|garden|library|lakeside|riverside|rivers?|lake|beach|coast|countryside|fields?|forest|woods|village|town|city|neighbou?rhood|mountains?|street|cafes?|coffee shop|restaurant|market|malls?|shops?|galleries|museum|shop|stadium|cinema|gym|pool|court|club|campus|school|room|home|nearby|cong vien|khu pho|thu vien|khu vuon|bo song|ven song|bo ho|quan ca phe|quan cafe|khu cho|phong em|o nha|gan nha)\b/;
const weather=/\b(?:weather|rains?|raining|rainy|rained|rainfall|downpour|storms?|stormy|typhoon|hot|heat|sunny|snow(?:ing)?|cold|windy|humid|forecast|thoi tiet|troi mua|mua to|mua lon|nang gat|troi nong|nang nong|troi lanh|con bao)\b/;

export const entries=[
  {
    source:'FAMILY',page:2,term:'confide in',ipa:'/kənˈfaɪd ɪn/',meaning:'tin tưởng tâm sự với ai',priority:3,
    tip:'Dùng “confide in + người”, rồi thêm “about” nếu muốn nói em tâm sự chuyện gì.',
    match:/\b(?:tell (?:my (?:best |closest )?(?:friend|sister|brother|mother|father|mum|mom|dad)|her|him|them) (?:all )?my secrets|share (?:my |our )?(?:secrets|private thoughts|personal problems) with|open up to (?:my|him|her|them)|tam su voi|chia se (?:nhung )?bi mat)\b/,
    exclude:/\b(?:dont trust|cannot trust|cant trust|khong tin tuong)\b/,
    forms:/confid(?:e|es|ed|ing) in/,
    edits:[[/\btell (my (?:best |closest )?(?:friend|sister|brother|mother|father|mum|mom|dad)|her|him|them) my secrets(?=\s*(?:[.,!?;]|$))/i,'confide in $1'],[/\bshare my personal problems with\b/i,'confide in'],[/\bopen up to\b/i,'confide in']],
    cue:'Điều gì ở cách người ấy phản hồi khiến em thấy an tâm khi kể chuyện riêng?',
    test:'I go for walks with my best friend because I can tell her my secrets.'
  },
  {
    source:'FAMILY',page:1,term:'a good listener',ipa:'/ə ɡʊd ˈlɪsənə/',meaning:'người biết lắng nghe',priority:3,
    tip:'Dùng “is a good listener” để mô tả một người. Nếu nói về nhiều người, dùng “are good listeners”.',
    match:/\b(?:(?:she|he|they|my (?:mum|mom|dad|sister|brother|friend)) (?:really |always |actually )?listens? to me|listens? (?:to me )?(?:carefully|without judging|without interrupting)|lang nghe (?:em|toi|minh)|chiu nghe em)\b/,
    exclude:/\blisten(?:s)? to me (?:sing|play|read|practise|practice|speak english)\b/,
    forms:/(?:a (?:really |very )?good listener|good listeners)/,
    edits:[[/\b(she|he|my (?:mum|mom|dad|sister|brother|friend)) (?:always |really )?listens to me(?: carefully)?(?=[.!?,;]|$)/i,'$1 is a good listener'],[/\bthey (?:always |really )?listen to me carefully(?=[.!?,;]|$)/i,'they are good listeners']],
    cue:'Khi em kể chuyện, người ấy làm gì để em biết họ thật sự đang lắng nghe?',
    test:'I like talking to my mum after school because she always listens to me.'
  },
  {
    source:'FAMILY',page:8,term:'on the same wavelength',ipa:'/ɒn ðə seɪm ˈweɪvleŋθ/',meaning:'hợp ý nhau, dễ hiểu ý nhau',priority:3,
    tip:'Dùng “we’re on the same wavelength” khi hai người dễ hiểu nhau trong lúc trò chuyện.',
    match:/\b(?:we (?:usually |just |really |always )?(?:understand each other (?:so |very |really )?well|think (?:alike|the same way)|get each other)|same sense of humo(?:u)?r|hieu y nhau|rat hop y|cung tan so|hop tinh nhau)\b/,
    forms:/on the same wavelength/,
    edits:[[/\b(we) (usually |just |really |always )?(?:understand each other (?:so |very |really )?well|think (?:alike|the same way)|get each other)\b/i,'$1’re $2on the same wavelength']],
    cue:'Có lần nào hai người hiểu ngay ý nhau dù một người chưa nói hết câu không?',
    test:'I spend my weekends with my cousin because we think alike.'
  },
  {
    source:'FAMILY',page:2,term:'strike up a conversation',ipa:'/straɪk ʌp ə ˌkɒnvəˈseɪʃən/',meaning:'bắt chuyện với ai',priority:2,
    tip:'Thêm “with + người” sau cụm này. Dạng quá khứ là “struck up a conversation”.',
    match:/\b(?:(?:start|starting|started|begin|began) (?:a )?(?:conversation|chat)s? with|start(?:ed|ing)? talking to (?:strangers|new people|someone new|people i dont know)|bat chuyen voi|mo loi voi)\b/,
    forms:/(?:strike|strikes|struck|striking) up (?:a conversation|conversations)/,
    edits:[[/\b(?:start|begin) a (?:conversation|chat) with\b/i,'strike up a conversation with'],[/\b(?:start|begin) conversations with\b/i,'strike up conversations with'],[/\b(?:started|began) a (?:conversation|chat) with\b/i,'struck up a conversation with'],[/\bstarting a (?:conversation|chat) with\b/i,'striking up a conversation with'],[/\bstart talking to (?=strangers|new people|someone new|people I don’t know)/i,'strike up a conversation with ']],
    cue:'Em thường mở lời bằng chủ đề gì khi bắt chuyện?',
    test:'Playing chess at the park helps me start a conversation with someone new.'
  },
  {
    source:'FAMILY',page:3,term:'spend quality time together',ipa:'/spend ˈkwɒləti taɪm təˈɡeðə/',meaning:'dành thời gian ý nghĩa bên nhau',priority:2,
    tip:'Dùng “we spend quality time together” khi muốn nhấn mạnh sự gắn kết trong lúc ở bên nhau.',
    match:/\b(?:spend(?:ing)? (?:some )?(?:meaningful|quality|uninterrupted) time together|time (?:to bond|together as a family)|(?:we|us) (?:can |could |to )?get closer|brings? us closer|giup (?:ca nha|chung em|gia dinh|tui em) (?:gan nhau|gan gui|gan ket)|gan ket (?:voi )?gia dinh|thoi gian y nghia ben nhau)\b/,
    context:people,forms:/(?:spend|spends|spending|spent) (?:some )?quality time together/,
    edits:[[/\b(spend|spent|spending) (some )?meaningful time together\b/i,'$1 $2quality time together']],
    cue:'Trong lúc ở bên nhau, khoảnh khắc nào khiến em thấy cả nhà hoặc cả nhóm gần nhau hơn?',
    test:'We cook together on Sundays so we can spend some meaningful time together.'
  },
  {
    source:'FAMILY',page:9,term:'shared interests',ipa:'/ʃeəd ˈɪntrəsts/',meaning:'những sở thích chung',priority:2,
    tip:'“We have shared interests” nêu điểm chung. Thêm “such as” rồi kể một sở thích cụ thể.',
    match:/\b(?:the same (?:interests|hobbies)|common interests|interests in common|we both (?:like|enjoy|love|are into)|both of us (?:like|enjoy|love)|chung so thich|cung so thich|ca hai (?:dua )?deu (?:thich|me))\b/,
    context:people,exclude:/\b(?:dont have the same|different interests|opposite tastes|nothing in common|khong co diem chung)\b/,
    forms:/shared interests?/,
    edits:[[/\b(?:the same interests|common interests)\b/i,'shared interests'],[/\b(we have|we had) (a few |some |many )?interests in common\b/i,'$1 $2shared interests']],
    cue:'Hai người cùng thích điều gì và sở thích ấy giúp hai người có thêm chuyện gì để nói?',
    test:'I hang out with my neighbours because we have the same interests.'
  },
  {
    source:'FAMILY',page:2,term:'drift apart',ipa:'/drɪft əˈpɑːt/',meaning:'dần trở nên xa cách',priority:3,
    tip:'“We’ve drifted apart” diễn tả hai người dần ít thân thiết hơn trước.',
    match:/\b(?:(?:we|friends) (?:have |had |gradually |slowly ){0,2}(?:bec(?:ame|ome) less close|grew distant|grew apart)|weve (?:slowly |gradually )?(?:grown apart|become less close)|used to be close but now|dan xa cach|dan xa nhau|khong con than nhu truoc)\b/,
    forms:/drift(?:s|ed|ing)? apart/,
    edits:[[/\bgrew (?:apart|distant)\b/i,'drifted apart'],[/\b(?:grown apart|became less close)\b/i,'drifted apart']],
    cue:'Thói quen nào trước đây hai người hay làm cùng nhau nhưng giờ ít còn dịp làm?',
    test:'I used to play games with a school friend, but we gradually grew apart.'
  },
  {
    source:'FAMILY',page:5,term:'make it a point to',ipa:'/meɪk ɪt ə pɔɪnt tə/',meaning:'chủ động duy trì một việc mình coi trọng',priority:2,
    tip:'Theo sau “make it a point to” là động từ nguyên mẫu, chẳng hạn “call” hoặc “visit”.',
    match:/\b(?:i (?:always )?make (?:sure|an effort) to (?:see|visit|spend time with|call|phone|meet|eat with|have dinner with|talk to|play with|text)|i (?:still |always )?find time (?:for my family|to (?:see|visit|call|meet))|luon co gang (?:goi|gap|ve an com|ve tham)|du ban (?:may )?van)\b/,
    context:people,forms:/(?:make|makes|made|making) it a point to/,
    edits:[[/\b(I) (?:always )?make (?:sure|an effort) to (?=see|visit|spend time with|call|phone|meet|eat with|have dinner with|talk to|play with|text)/i,'$1 make it a point to ']],
    cue:'Em sắp xếp thời gian thế nào để giữ thói quen ấy ngay cả khi bận?',
    test:'Even when I’m busy, I always make sure to call my grandparents on Sundays.'
  },
  {
    source:'FAMILY',page:6,term:'a small circle of friends',ipa:'/ə smɔːl ˈsɜːkl əv frendz/',meaning:'một nhóm bạn nhỏ',priority:2,
    tip:'Dùng “a small circle of close friends” nếu em muốn nói rõ các thành viên rất thân nhau.',
    match:/\b(?:a small group of (?:close )?friends|just a few (?:close )?friends|only (?:a few|two or three) (?:close )?friends|nhom ban nho|vai nguoi ban than|chi co vai (?:nguoi )?ban)\b/,
    forms:/a small circle of (?:close )?friends/,
    edits:[[/\ba small group of (close )?friends\b/i,'a small circle of $1friends'],[/\b(I) (?:have just|only have|have only) a few (close )?friends\b/i,'$1 have a small circle of $2friends']],
    cue:'Ở trong nhóm ít người, em thấy việc trò chuyện hay lên kế hoạch đi chơi có gì khác?',
    test:'I prefer going out with a small group of close friends.'
  },
  {
    source:'FAMILY',page:6,term:'solitude',ipa:'/ˈsɒlɪtjuːd/',meaning:'khoảng thời gian ở một mình',priority:2,
    tip:'“Enjoy a bit of solitude” diễn tả cảm giác dễ chịu khi được ở một mình.',
    match:/\b(?:(?:enjoy|love|like|need|want|prefer) (?:a little |a bit of |some |my )?(?:quiet time (?:alone|to myself)|time to myself|time on my own|peace and quiet)|(?:enjoy|love|like) being alone|thich (?:su yen tinh khi )?o mot minh|can (?:mot )?(?:khoang )?(?:thoi gian|khong gian) rieng)\b/,
    context:/\b(?:myself|alone|on my own|my own company|mot minh|khong gian rieng|thoi gian rieng)\b/,
    exclude:/\b(?:lonely|loneliness|i hate being alone|i dont (?:really )?(?:like|enjoy) being alone|i dislike being alone|co don|ghet o mot minh|khong thich o mot minh)\b/,
    edits:[[/\b(enjoy|love|like|need|want|prefer) (?:a little |a bit of |some |my )?(?:quiet time (?:alone|to myself)|time to myself|time on my own|being alone)(?=[.!?,; ]|$)/i,'$1 a bit of solitude']],
    cue:'Khi có thời gian riêng, em làm được điều gì mà khi có người bên cạnh lại khó làm?',
    test:'After a noisy day at school, I enjoy some quiet time alone.'
  },
  {
    source:'FAMILY',page:1,term:'run in the family',ipa:'/rʌn ɪn ðə ˈfæməli/',meaning:'là sở thích hay năng khiếu chung của nhiều người trong gia đình',priority:2,
    tip:'Khi chủ ngữ là “a love of music”, dùng “runs in the family”.',
    match:/\b(?:(?:everyone|everybody) in my family (?:likes|loves|enjoys|is good at)|my whole family (?:likes|loves|enjoys)|(?:talent|gift|passion|love) for [a-z]+ (?:is|was) (?:common|shared) in my family|ca nha (?:em |minh |toi )?(?:deu |cung )?(?:thich|me|gioi)|gia dinh em ai cung)\b/,
    forms:/(?:run|runs|ran|running) in (?:the|my|our) family/,
    edits:[[/\b(?:everyone in my family|my whole family) loves (music|football|basketball|badminton|chess|reading|painting|singing|dancing|cooking|gardening|cycling|swimming|art)(?=[.!?,;]|$)/i,'A love of $1 runs in the family']],
    cue:'Trong nhà, ai là người đầu tiên em thấy làm việc này và em nhớ nhất điều gì?',
    test:'Everyone in my family loves music.'
  },
  {
    source:'HOMETOWN',page:12,term:"a stone's throw from",ipa:'/ə stəʊnz θrəʊ frəm/',meaning:'chỉ cách một quãng rất ngắn',priority:2,
    tip:'Đặt địa điểm phía sau “from”, ví dụ “a stone’s throw from my school”.',
    match:/\b(?:very close to (?:my |our |the )?(?:home|house|school|flat|apartment|park|library|campus)|right (?:next to|by) (?:my |our |the )?(?:home|house|school|flat|apartment|park|library|campus)|just (?:a |one |two |three |2 |3 )minutes? (?:walk )?from|ngay sat (?:nha|truong)|rat gan (?:nha|truong)|cach (?:nha|truong) chi vai buoc)\b/,
    context:place,forms:/a stones throw (?:away )?from/,
    edits:[[/\bvery close to (?=(?:my |our |the )?(?:home|house|school|flat|apartment|park|library|campus)\b)/i,"a stone’s throw from "]],
    cue:'Vì chỗ đó ở rất gần, em có thể tranh thủ ghé vào lúc nào trong ngày?',
    test:'I play basketball at a court that’s very close to my school.'
  },
  {
    source:'HOMETOWN',page:11,term:'green spaces',ipa:'/ɡriːn ˈspeɪsɪz/',meaning:'những không gian xanh như công viên và vườn cây',priority:1,
    tip:'“Green spaces” thường dùng khi nói về những nơi có cây cỏ trong khu dân cư.',
    match:/\b(?:parks and gardens|green areas|places with (?:lots of|a lot of|many|plenty of) trees|lots of trees in (?:our|the|my) (?:park|neighbou?rhood)|khong gian xanh|cong vien (?:co )?nhieu cay|nhung noi co nhieu cay)\b/,
    forms:/green spaces?/,
    edits:[[/\bgreen areas\b/i,'green spaces'],[/\bplaces with (?:lots of|a lot of|many|plenty of) trees\b/i,'green spaces']],
    cue:'Ở nơi có nhiều cây, em thích làm gì mà trên đường phố khó thực hiện hơn?',
    test:'I usually go running in the green areas around my neighbourhood.'
  },
  {
    source:'HOMETOWN',page:13,term:'a tranquil atmosphere',ipa:'/ə ˈtræŋkwɪl ˈætməsfɪə/',meaning:'bầu không khí yên bình',priority:2,
    tip:'Nói “it has a tranquil atmosphere” để tả cảm giác yên bình của một nơi.',
    match:/\b(?:(?:a |the |its )?(?:quiet and peaceful|peaceful|calm|relaxing) (?:atmosphere|ambience)|(?:its|it is|the place is|the park is|its so) (?:so |very |really )?(?:quiet and peaceful|peaceful there|peaceful and quiet)|khong khi (?:rat )?(?:yen binh|thanh binh|yen tinh)|khong gian (?:rat )?(?:yen tinh|yen binh))\b/,
    context:place,forms:/(?:a |the |its )?tranquil atmosphere/,
    edits:[[/\b(?:quiet and peaceful|peaceful|calm) (?:atmosphere|ambience)\b/i,'tranquil atmosphere'],[/\b(it) is quiet and peaceful(?=[.!?,;]|$)/i,'$1 has a tranquil atmosphere']],
    cue:'Âm thanh hay khung cảnh nào khiến em thấy nơi đó yên bình?',
    test:'I like reading at this coffee shop because it has a peaceful atmosphere.'
  },
  {
    source:'HOMETOWN',page:11,term:'bustling',ipa:'/ˈbʌslɪŋ/',meaning:'nhộn nhịp, đầy sức sống',priority:1,
    tip:'Có thể nói “a bustling market” hoặc “bustling with people”.',
    match:/\b(?:(?:busy and lively|lively and busy|busy and full of life|full of activity|full of life) (?:streets?|market|city|town|neighbou?rhood|mall|cafes?)|(?:street|market|city|town|neighbou?rhood|mall|cafe) (?:is|was) (?:always )?(?:busy and lively|full of life|full of activity)|(?:khu cho|pho|duong pho|khu pho|thanh pho) (?:ve dem )?(?:rat )?(?:nhon nhip|nao nhiet)|khong khi nhon nhip)\b/,
    edits:[[/\b(?:busy and lively|lively and busy|busy and full of life)\b/i,'bustling'],[/\b(street|market|city|town|neighbou?rhood|mall|caf[eé]) (is|was) (always )?(?:full of life|full of activity)\b/i,'$1 $2 $3bustling']],
    cue:'Người ta thường làm gì ở đó vào lúc nhộn nhịp nhất?',
    test:'At weekends, I love exploring the busy and lively streets near my home.'
  },
  {
    source:'HOMETOWN',page:12,term:'local delicacies',ipa:'/ˈləʊkəl ˈdelɪkəsiz/',meaning:'những món đặc sản địa phương',priority:2,
    tip:'Sau “try” hoặc “sample”, dùng “local delicacies” để nói đến những món đặc trưng của vùng đó.',
    match:/\b(?:local (?:specialties|specialities|special dishes|specialty dishes)|dishes (?:that |which )?(?:my hometown|this area|the town|my city) is famous for|dac san (?:dia phuong|que|vung|noi|o)|mon an dac trung)\b/,
    forms:/local delica(?:cy|cies)/,
    edits:[[/\blocal (?:specialties|specialities|special dishes|specialty dishes)\b/i,'local delicacies']],
    cue:'Nếu rủ bạn đi ăn, em sẽ giới thiệu món đặc sản nào và tả hương vị ra sao?',
    test:'I take my friends to the night market to try local specialities.'
  },
  {
    source:'HOMETOWN',page:12,term:'off the beaten track',ipa:'/ɒf ðə ˈbiːtən træk/',meaning:'nằm ngoài những nơi du khách thường lui tới',priority:2,
    tip:'Dùng sau tên địa điểm, chẳng hạn “a beach off the beaten track”.',
    match:/\b(?:(?:places|spots|villages|beaches|trails|paths|areas) (?:that |where )?(?:very )?few tourists (?:visit|go to|know about)|away from (?:the )?(?:usual tourist spots|main tourist areas)|(?:places|beaches|trails) (?:that )?tourists rarely visit|(?:noi|cho|dia diem) it (?:khach du lich|nguoi) (?:biet|lui toi|ghe tham))\b/,
    forms:/off the beaten (?:track|path)/,
    edits:[[/\b(places|spots|villages|beaches|trails|paths|areas) (?:that )?(?:(?:very )?few tourists (?:visit|go to|know about)|tourists rarely visit)\b/i,'$1 off the beaten track']],
    cue:'Ở một nơi ít du khách, em thường để ý điều gì mà chỗ nổi tiếng khó thấy?',
    test:'I spend my weekends cycling to villages that few tourists visit.'
  },
  {
    source:'WEATHER',page:12,term:'check the forecast',ipa:'/tʃek ðə ˈfɔːkɑːst/',meaning:'xem dự báo thời tiết',priority:2,
    tip:'Thêm “before + V-ing” để nói em thường xem dự báo trước khi làm gì.',
    match:/\b(?:(?:check|checking|checked|look at|looked at|looking at) (?:the |my )?weather (?:forecast|app)|(?:check|checking|checked) (?:the weather|if it will rain|whether it will rain) before|(?:xem|kiem tra) (?:du bao )?thoi tiet)\b/,
    forms:/check(?:s|ed|ing)? the (?:weather )?forecast/,
    edits:[[/\b(?:look at|check) (?:the )?weather forecast\b/i,'check the forecast'],[/\b(?:looked at|checked) (?:the )?weather forecast\b/i,'checked the forecast'],[/\b(?:looking at|checking) (?:the )?weather forecast\b/i,'checking the forecast'],[/\b(check|checked|checking) (?:the weather|if it will rain|whether it will rain) before\b/i,'$1 the forecast before']],
    cue:'Khi xem dự báo, em dựa vào thông tin nào để chọn giờ hoặc chỗ đi chơi?',
    test:'I check if it will rain before I go cycling.'
  },
  {
    source:'WEATHER',page:11,term:'stay indoors',ipa:'/steɪ ˌɪnˈdɔːz/',meaning:'ở trong nhà, tránh ra ngoài',priority:2,
    tip:'Dùng “stay indoors” khi nói về việc ở trong một tòa nhà để tránh thời tiết bên ngoài.',
    match:/\b(?:stay(?:s|ed|ing)? inside(?! the| my| our| his| her)|stay(?:s|ed|ing)? (?:at )?home (?:when|if|because|on rainy|on hot)|(?:rainy days|when it rains|when its hot) i (?:usually |often |just )?stay (?:at )?home|o trong nha|o nha (?:khi|neu|vi) troi)\b/,
    context:weather,forms:/stay(?:s|ed|ing)? indoors/,
    edits:[[/\b(stay|stays|stayed|staying) inside(?= (?:and|because|when|on|during|if|to|until|as|for|whenever)\b|[,.!?;]|$)/i,'$1 indoors']],
    cue:'Ở trong nhà những hôm như vậy, em thích nhất điều gì?',
    test:'I stay inside and read comics when it rains.'
  },
  {
    source:'WEATHER',page:1,term:'scorching heat',ipa:'/ˈskɔːtʃɪŋ hiːt/',meaning:'cái nóng gay gắt',priority:2,
    tip:'Dùng “in the scorching heat” để tả điều kiện lúc hoạt động ngoài trời.',
    match:/\b(?:(?:intense|extreme|unbearable|blistering) heat|(?:it(?:s| is)|the weather (?:is|was)) (?:unbearably|extremely|boiling|sweltering) hot|(?:its|it is|it gets) too hot to (?:go|run|play|exercise|walk|ride|swim)|(?:nang|nong) (?:gay gat|nhu do lua|chay da|oi buc)|troi qua nong de)\b/,
    edits:[[/\b(?:intense|extreme|unbearable|blistering) heat\b/i,'scorching heat']],
    cue:'Vào ngày nóng gắt, em điều chỉnh thời gian hay cường độ hoạt động thế nào?',
    test:'I go jogging early to avoid the extreme heat in the afternoon.'
  },
  {
    source:'WEATHER',page:5,term:'pouring rain',ipa:'/ˈpɔːrɪŋ reɪn/',meaning:'mưa như trút nước',priority:2,
    tip:'Dùng “in the pouring rain” để nói về một việc diễn ra giữa trời mưa to.',
    match:/\b(?:(?:very |really )?heavy rain|torrential rain|rain(?:s|ed|ing)? (?:very |really |so )?(?:heavily|hard)|mua (?:rat |qua )?(?:to|lon|nhu trut nuoc|tam ta))\b/,
    edits:[[/\b(?:very |really )?heavy rain\b/i,'pouring rain'],[/\btorrential rain\b/i,'pouring rain']],
    cue:'Lúc mưa to, hoạt động của em thay đổi thế nào so với ngày thường?',
    test:'I got caught in the heavy rain on my way to football practice.'
  },
  {
    source:'WEATHER',page:8,term:'call off',ipa:'/kɔːl ɒf/',meaning:'hủy một kế hoạch hoặc sự kiện',priority:3,
    tip:'Nói “call off the picnic” hoặc “call it off” nếu đã nhắc đến buổi dã ngoại.',
    match:/\b(?:cancel(?:s|led|ed|ling|ing)? (?:my |our |their |a |the |that )?(?:plans?|picnic|game|match|trip|outing|hike|walk|practice|training|meet up|concert|ride|class)|(?:picnic|game|match|trip|outing|concert|ride|practice|training|class) (?:was|is|got) cancel(?:led|ed)|huy (?:bo )?(?:ke hoach|buoi|chuyen|tran|cuoc hen))\b/,
    context:weather,forms:/call(?:s|ed|ing)? (?:it |them |(?:my |our |the |a )?(?:game|match|plans?|picnic|trip|hike|walk|outing|concert|ride|class) )?off/,
    edits:[[/\bcancel(?:led|ed)\b/i,'called off'],[/\bcancel(?:ling|ing)\b/i,'calling off'],[/\bcancels\b/i,'calls off'],[/\bcancel\b/i,'call off']],
    cue:'Sau khi phải hủy kế hoạch vì thời tiết, em đã làm gì trong khoảng thời gian đó?',
    test:'We cancelled our picnic because of the rain.'
  },
  {
    source:'WEATHER',page:12,term:'a backup plan',ipa:'/ə ˈbækʌp plæn/',meaning:'một phương án dự phòng',priority:3,
    tip:'Sau “have a backup plan”, dùng “in case” để nêu tình huống có thể phát sinh.',
    match:/\b(?:a (?:second|spare|back up) plan|an alternative plan|a plan b|(?:if|in case) it rains (?:we|i) (?:will |can |could |just )?(?:play|go|stay|watch|do|meet|move|read) [a-z ]{1,32}instead|phuong an (?:khac|du phong)|ke hoach du phong)\b/,
    context:weather,forms:/(?:a |our |my )?back ?up plans?/,
    edits:[[/\b(?:a (?:second|spare) plan|an alternative plan|a plan b)\b/i,'a backup plan']],
    cue:'Nếu thời tiết đổi bất ngờ, em có thể chuyển sang hoạt động nào mà vẫn giữ được điều em mong chờ?',
    test:'I always have an alternative plan in case it rains.'
  }
];
