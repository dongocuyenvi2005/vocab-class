// Only the learner supplies the experience. Replacements paraphrase a specific
// span of their wording, while cues ask for the missing personal detail.
export const entries=[
  {
    source:'HOBBY',page:2,term:'a creative outlet',ipa:'/ə kriˈeɪtɪv ˈaʊtlet/',meaning:'cách để thể hiện sự sáng tạo',
    tip:'Dùng “a creative outlet” sau “is” hoặc “gives me”.',
    match:/\b(?:a way (?:for me )?to (?:be creative|express (?:myself|my creativity))|express (?:myself|my creativity|my (?:feelings|emotions)|how i feel)|put my (?:feelings|emotions) into (?:my )?(?:art|drawings|paintings|music)|show my creativity|(?:the hien|boc lo|giai bay|dien ta) (?:su sang tao|ban than|cam xuc)|thoa suc sang tao)\b/,
    context:/\b(?:draw|drawing|paint|painting|sketch|sketching|make|making|write|writing|journal|journaling|poetry|poems?|art|pottery|creat\w*|music|singing|dance|dancing|edit|editing|design\w*|photography|photos|crafts?|ve tranh|(?:em |minh |toi )?(?:thich )?ve (?:de|vi)|em ve|minh ve|viet|chup anh|sang tac|lam gom|nhay)\b/,
    cue:'Em có thể thể hiện điều gì qua tác phẩm mà khi nói ra lại thấy khó?',
    edits:[
      [/\ba way (?:for me )?to express (?:my (?:feelings|emotions)|how I feel)\b/i,'a creative outlet for my feelings'],
      [/^I (draw|paint|sketch) to express (?:my (?:feelings|emotions)|how I feel)\b/i,'$1ing gives me a creative outlet for my feelings'],
      [/\bbecause I can express (?:my (?:feelings|emotions)|how I feel)\b/i,'because it gives me a creative outlet for my feelings'],
      [/\b(?:lets|allows|helps) me (?:to )?express (?:my (?:feelings|emotions)|how I feel)\b/i,'gives me a creative outlet for my feelings'],
      [/\ba way (?:for me )?to (?:be creative|express (?:myself|my creativity))\b/i,'a creative outlet'],[/\b(?:lets|allows|helps) me (?:to )?(?:express (?:myself|my creativity)|be creative)(?=[.!?]|$)/i,'gives me a creative outlet']],
    test:'I like drawing because it gives me a way to express myself.',priority:3
  },
  {
    source:'HOBBY',page:2,term:'stimulate my imagination',ipa:'/ˈstɪmjəleɪt maɪ ɪˌmædʒɪˈneɪʃn/',meaning:'khơi gợi trí tưởng tượng của tôi',
    tip:'Với chủ ngữ số ít, dùng “stimulates my imagination”.',
    match:/\b(?:use my imagination|makes? me imagine|gets? my imagination going|imagine (?:new|different|my own|what|how)|dream up|kich thich tri tuong tuong|tuong tuong ra)\b/,
    cue:'Có hình ảnh hay ý tưởng nào em tự nghĩ ra từ đó không?',
    forms:/stimulat(?:e|es|ed|ing) my imagination/,
    edits:[[/\bgets my imagination going\b/i,'stimulates my imagination'],[/\bget my imagination going\b/i,'stimulate my imagination'],[/\b(?:helps|lets) me use my imagination\b/i,'stimulates my imagination']],
    test:'I enjoy writing short stories because it gets my imagination going.',priority:3
  },
  {
    source:'HOBBY',page:2,term:'a sense of accomplishment',ipa:'/ə sens əv əˈkʌmplɪʃmənt/',meaning:'cảm giác tự hào khi hoàn thành việc gì',
    tip:'“Give me a sense of accomplishment” diễn tả cảm giác khi làm được một việc.',
    match:/\b(?:feel proud (?:of myself|when|after)|makes? me (?:feel )?proud of myself|a feeling of (?:achievement|success)|a sense of achievement|cam giac thanh tuu|tu hao khi|thay minh lam duoc)\b/,
    cue:'Em đã làm xong việc gì khiến em tự hào nhất? Phần nào mất nhiều công sức nhất?',
    exclude:/\b(?:proud of (?:my |our )(?:family|brother|sister|parents?|friends?|teammates?)|proud when (?:he|she|they))\b/,
    edits:[[/\b(?:a feeling of (?:achievement|success)|a sense of achievement)\b/i,'a sense of accomplishment'],[/\bmakes me (?:feel )?proud of myself\b/i,'gives me a sense of accomplishment'],[/\bI feel proud (?:of myself )?(?=when\b|after\b)/i,'I get a sense of accomplishment ']],
    test:'I feel proud of myself when I finish a difficult puzzle.',priority:3
  },
  {
    source:'HOBBY',page:2,term:'blow off some steam',ipa:'/bləʊ ɒf səm stiːm/',meaning:'xả bớt bực bội hoặc căng thẳng',
    tip:'Cụm thân mật, hợp khi kể cách em giải tỏa áp lực hoặc cơn bực.',
    match:/\b(?:let (?:off )?(?:some )?steam|let out (?:my )?(?:frustration|anger)|release (?:my |some )?(?:frustration|stress|anger)|(?:relieve|reduce|deal with|get rid of) (?:my |some )?stress|when i(?:m| am) (?:angry|frustrated|stressed)|xa (?:stress|gian)|giai toa (?:cang thang|buc boi|ap luc))\b/,
    context:/\b(?:play(?:ing)? (?:badminton|football|tennis|soccer|basketball|volleyball|sports?)|gym|work(?:ing)? out|box(?:ing)?|exercis\w+|swim(?:ming)?|running|jogging|a run|dance|dancing|cycling|tap gym|da bong|cau long|chay bo|boi loi|nhay)\b/,
    exclude:/\b(?:watch(?:ing)? (?:a |the )?(?:match|football|badminton|soccer|sports?)|makes? me (?:angry|frustrated))\b/,
    cue:'Sau khi vận động, em thấy cơn bực hay áp lực thay đổi thế nào?',
    forms:/(?:blow|blows|blowing|blew|blown) off (?:some )?steam/,
    edits:[[/\b(?:let out (?:my )?(?:frustration|anger)|release (?:my |some )?(?:frustration|stress|anger)|(?:relieve|reduce|deal with|get rid of) (?:my |some )?stress)\b/i,'blow off some steam']],
    test:'I play basketball to release stress after school.',priority:3
  },
  {
    source:'HOBBY',page:2,term:'disconnect from technology',ipa:'/ˌdɪskəˈnekt frəm tekˈnɒlədʒi/',meaning:'tạm ngưng dùng các thiết bị công nghệ',
    tip:'Sau “disconnect” dùng “from”. Chỉ dùng khi em chủ động tạm rời các thiết bị.',
    match:/\b(?:take a break from (?:screens|technology|my devices|electronic devices)|get away from (?:screens|technology|my devices)|spend (?:some )?time away from screens|stay off (?:my devices|screens)|screen free|tranh xa (?:man hinh|cac thiet bi)|roi xa cong nghe|ngung dung thiet bi dien tu)\b/,
    cue:'Khi tạm rời màn hình, em để ý thấy điều gì xung quanh mình?',
    forms:/disconnect(?:s|ed|ing)? from technology/,
    edits:[[/\b(?:take a break from (?:screens|technology|my devices|electronic devices)|get away from (?:screens|technology|my devices)|spend (?:some )?time away from screens)\b/i,'disconnect from technology']],
    test:'I go for walks to take a break from screens.',priority:3
  },
  {
    source:'HOBBY',page:2,term:'keep myself occupied',ipa:'/kiːp maɪˈself ˈɒkjəpaɪd/',meaning:'kiếm việc để làm cho đỡ chán',
    tip:'Dùng “keep myself occupied” nếu chính em là người tìm việc để làm.',
    match:/\b(?:keep myself busy|pass the time|kill (?:some )?time|avoid getting bored|when i(?:m| am) bored|cho do chan|giet thoi gian|de bot chan|luc chan)\b/,
    exclude:/\b(?:it(?:s| is) boring|makes? me bored)\b/,
    cue:'Những lúc nào em thường tìm đến hoạt động này để đỡ chán?',
    forms:/(?:keep|keeping|kept) myself occupied/,
    edits:[[/\b(?:keep myself busy|avoid getting bored|pass the time|kill (?:some )?time)(?=[,.!?]|$| (?:when|while|on|at|during|after|before)\b)/i,'keep myself occupied']],
    test:'I make paper models to keep myself busy during the holidays.',priority:2
  },
  {
    source:'HOBBY',page:2,term:'sharpen my skills',ipa:'/ˈʃɑːpən maɪ skɪlz/',meaning:'trau dồi kỹ năng đã có',
    tip:'Có thể chèn tên kỹ năng vào giữa, chẳng hạn “sharpen my listening skills”.',
    match:/\b(?:improve|develop|practise|practice|polish|work on) my (?:[a-z]+ )?skills\b|\b(?:trau doi|ren luyen|cai thien) (?:ki|ky) nang\b/,
    cue:'Em tập trung luyện kỹ năng nào? Dấu hiệu nào cho thấy em đang tiến bộ?',
    forms:/sharpen(?:s|ing|ed)? my (?:[a-z]+ )?skills/,
    edits:[[/\b(?:improve|develop|practi[sc]e|polish|work on) my ((?:[a-z]+ )?)skills\b/i,'sharpen my $1skills']],
    test:'I play chess to improve my skills.',priority:2
  },
  {
    source:'HOBBY',page:4,term:'spark my interest in',ipa:'/spɑːk maɪ ˈɪntrəst ɪn/',meaning:'khơi gợi hứng thú của tôi với điều gì',
    tip:'Sau “spark my interest in” dùng danh từ hoặc động từ thêm -ing.',
    match:/\b(?:got me interested in|made me interested in|first got me into|led me to become interested in|khien em (?:bat dau )?thich|khoi goi niem dam me)\b/,
    cue:'Chi tiết nào trong trải nghiệm đó khiến em muốn tìm hiểu sâu hơn?',
    forms:/spark(?:s|ed|ing)? my interest in/,
    edits:[[/\b(?:got me interested in|made me interested in|led me to become interested in)\b/i,'sparked my interest in'],[/\bfirst got me into\b/i,'first sparked my interest in']],
    test:'Reading comics as a child got me interested in drawing.',priority:3
  },
  {
    source:'HOBBY',page:1,term:'have a knack for',ipa:'/hæv ə næk fə/',meaning:'có năng khiếu làm việc gì',
    tip:'“Have a knack for” đi với danh từ hoặc động từ thêm -ing, nhấn mạnh năng khiếu tự nhiên.',
    match:/\b(?:naturally good at|have a natural (?:talent|gift) for|comes? naturally to me|co nang khieu|co tai bam sinh)\b/,
    cue:'Khi mới thử, em làm tốt phần nào ngay cả khi chưa luyện nhiều?',
    forms:/(?:have|has|had|having) a knack for/,
    edits:[[/\bI(?:['’]m| am) naturally good at\b/i,'I have a knack for'],[/\bhave a natural (?:talent|gift) for\b/i,'have a knack for']],
    test:'I enjoy photography because I’m naturally good at spotting tiny details.',priority:3
  },
  {
    source:'HOBBY',page:1,term:'grow to like',ipa:'/ɡrəʊ tə laɪk/',meaning:'dần dần thấy thích',
    tip:'Dùng “grew to like” cho thay đổi trong quá khứ hoặc “I’ve grown to like” nếu đến nay em vẫn thích.',
    match:/\b(?:gradually (?:started|began) to (?:like|enjoy)|grew on me|over time i (?:started|began) to like|i(?:ve| have) slowly (?:started|begun) to like|dan dan (?:em )?thich|cang ngay cang thich)\b/,
    exclude:/\b(?:ive|i have|weve|we have|hes|shes) gradually (?:started|begun) to (?:like|enjoy)\b/,
    cue:'Điều gì đã thay đổi từ lần đầu em thử đến lúc em bắt đầu thích?',
    forms:/(?:grow|grows|growing|grew|grown) to like/,
    edits:[[/\bgradually (?:started|began) to (?:like|enjoy)\b/i,'grew to like'],[/\b(I(?:['’]ve| have)) slowly (?:started|begun) to like\b/i,'$1 grown to like']],
    test:'I gradually started to like jogging as I got fitter.',priority:3
  },
  {
    source:'HOBBY',page:2,term:'boost my concentration',ipa:'/buːst maɪ ˌkɒnsənˈtreɪʃn/',meaning:'giúp tôi tập trung tốt hơn',
    tip:'Dùng “boosts my concentration” khi chủ ngữ là “it”, “music” hoặc một hoạt động.',
    match:/\b(?:improv(?:e|es) my (?:focus|concentration)|help(?:s)? me (?:to )?(?:concentrate|focus|stay focused)|so i can (?:focus|concentrate)|to (?:concentrate|focus)(?: better| on\b| when\b| while\b|$)|de tap trung|giup (?:em |minh |toi )?tap trung)\b/,
    exclude:/\b(?:distracts? me|harder to concentrate|cant focus|cant concentrate|mat tap trung)\b/,
    cue:'Em thấy mình làm được nhiều hơn hay mất ít thời gian hơn khi tập trung như vậy?',
    forms:/boost(?:s|ed|ing)? my concentration/,
    edits:[[/\b(?:improves my (?:focus|concentration)|helps me (?:to )?(?:concentrate|focus|stay focused)(?: better)?)(?=$|[,!.?]| (?:when|while|during|as|before|after)\b)/i,'boosts my concentration'],[/\b(?:improve my (?:focus|concentration)|help me (?:to )?(?:concentrate|focus|stay focused)(?: better)?)(?=$|[,!.?]| (?:when|while|during|as|before|after)\b)/i,'boost my concentration'],[/\bto (?:concentrate|focus)(?: better)?(?=[,.!?]|$| (?:when|while|during|as)\b)/i,'to boost my concentration']],
    test:'I listen to lo-fi music because it helps me focus while I study.',priority:3
  },
  {
    source:'MUSIC',page:8,term:'a catchy tune',ipa:'/ə ˈkætʃi tjuːn/',meaning:'giai điệu bắt tai, dễ nhớ',
    tip:'Dùng “a catchy tune” khi giai điệu dễ nhớ hoặc dễ ngân nga theo.',
    match:/\b(?:a catchy melody|an easy to remember (?:tune|melody)|a melody (?:that is|thats) easy to remember|catchy|easy to hum|bat tai|giai dieu de nho)\b/,
    context:/\b(?:music|songs?|tunes?|melod(?:y|ies)|pop|jazz|rock|rap|edm|artist|nhac|bai hat|giai dieu)\b/,
    exclude:/\b(?:ads?|commercials?|slogans?|advert\w*|quang cao)\b/,
    cue:'Đoạn nào em có thể ngân nga lại ngay sau lần nghe đầu tiên?',
    forms:/(?:a )?catchy tunes?/,
    edits:[[/\b(?:a catchy melody|an easy[- ]to[- ]remember (?:tune|melody)|a melody (?:that is|that['’]s) easy to remember)\b/i,'a catchy tune'],[/\bcatchy melodies\b/i,'catchy tunes']],
    test:'I like pop songs with a catchy melody.',priority:2
  },
  {
    source:'MUSIC',page:8,term:'a soothing melody',ipa:'/ə ˈsuːðɪŋ ˈmelədi/',meaning:'giai điệu êm dịu, giúp người nghe thư thái',
    tip:'Dùng “a soothing melody” cho giai điệu khiến em thấy dịu lại.',
    match:/\b(?:(?:soft|gentle|calming|peaceful|relaxing|mellow|soothing) (?:melod(?:y|ies)|tunes?|songs?|music|sounds?)|melod(?:y|ies) (?:that )?calms? me down|nhac (?:nhe nhang|em diu|du duong)|giai dieu (?:nhe nhang|em diu|du duong))\b/,
    cue:'Khi giai điệu ấy vang lên, cảm giác của em thay đổi ra sao?',
    forms:/(?:a )?soothing melod(?:y|ies)/,
    edits:[[/\ba (?:soft|gentle|calming|peaceful|relaxing|mellow) (?:melody|tune)\b/i,'a soothing melody'],[/\b(?:gentle|calming|relaxing|peaceful) (?:melodies|tunes)\b/i,'soothing melodies']],
    test:'Before bed I usually put on a song with a calming melody.',priority:2
  },
  {
    source:'MUSIC',page:8,term:'an upbeat rhythm',ipa:'/ən ˈʌpbiːt ˈrɪðəm/',meaning:'nhịp điệu vui tươi, sôi động',
    tip:'Dùng “an upbeat rhythm” để tả nhịp nhạc khiến em thấy phấn chấn.',
    match:/\b(?:(?:upbeat|energetic|lively|cheerful|bouncy) (?:beats?|rhythms?|music|songs?)|beat makes me want to dance|nhip (?:dieu |nhac )?(?:vui tuoi|soi dong)|nhac soi dong)\b/,
    cue:'Nhịp nhạc ấy khiến em muốn làm gì ngay khi nghe thấy?',
    forms:/(?:an |the )?upbeat rhythms?/,
    edits:[[/\b(?:a (?:lively|cheerful|bouncy)|an (?:upbeat|energetic)) beat\b/i,'an upbeat rhythm'],[/\b(?:lively|cheerful|energetic|upbeat) beats\b/i,'upbeat rhythms']],
    test:'I choose music with a lively beat when I go running.',priority:2
  },
  {
    source:'MUSIC',page:8,term:'relatable lyrics',ipa:'/rɪˈleɪtəbl ˈlɪrɪks/',meaning:'lời bài hát khiến người nghe thấy đồng cảm',
    tip:'“Lyrics” là danh từ số nhiều, có thể dùng “songs with relatable lyrics”.',
    match:/\b(?:lyrics (?:that |which )?i can relate to|i can relate to (?:the |those |their )?lyrics|lyrics (?:describe how i feel|reflect my own life|speak to me|match my mood|remind me of my own (?:life|experiences)|are similar to my own experiences)|loi (?:bai hat|nhac) (?:dung tam trang|giong cau chuyen cua em|de dong cam))\b/,
    cue:'Tình huống nào trong lời bài hát giống với trải nghiệm của em?',
    edits:[[/\bthe lyrics (?:describe how I feel|speak to me|reflect my own life)\b/i,'I find the lyrics relatable'],[/\blyrics (?:that |which )?I can relate to\b/i,'relatable lyrics'],[/\bI can relate to the lyrics\b/i,'I find the lyrics relatable']],
    forms:/(?:relatable lyrics|lyrics (?:are )?relatable)/,
    test:'I often listen to songs with lyrics I can relate to.',priority:3
  },
  {
    source:'MUSIC',page:9,term:'an earworm',ipa:'/ən ˈɪəwɜːm/',meaning:'giai điệu cứ lặp đi lặp lại trong đầu',
    tip:'Dùng “an earworm” khi em cứ vô thức nhớ lại một đoạn nhạc, dù thích hay không.',
    match:/\b(?:stuck in my head|keeps? (?:playing|repeating|going round) in my head|cant get (?:it|the tune|the song) out of my head|cu vang (?:len )?trong dau|am anh trong dau)\b/,
    context:/\b(?:music|songs?|pop|melody|tune|track|chorus|beat|lyrics|jingle|nhac|bai hat|dieu khuc)\b/,
    cue:'Phần nào cứ lặp lại trong đầu em? Điều đó làm em thích thú hay thấy phiền?',
    edits:[[/\b(?:a song|a tune) that (?:gets stuck in my head|keeps playing in my head)\b/i,'an earworm'],[/\b(this song|that song|the tune|the chorus) (?:gets stuck in my head|keeps playing in my head)\b/i,'$1 is an earworm']],
    test:'I listen to pop music and that song keeps playing in my head.',priority:3
  },
  {
    source:'MUSIC',page:9,term:'eclectic',ipa:'/ɪˈklektɪk/',meaning:'đa dạng, kết hợp nhiều phong cách khác nhau',
    tip:'Dùng “eclectic” để tả gu âm nhạc gồm nhiều thể loại khác nhau.',
    match:/\b(?:(?:musical taste|taste in music|playlist) is (?:quite |really |very )?(?:varied|diverse)|(?:varied|diverse) taste in music|(?:all sorts of|lots of different|a wide range of) (?:music|genres|musical styles)|gu (?:am )?nhac (?:cua em )?(?:rat )?da dang)\b/,
    context:/\b(?:music|musical|songs?|playlist|nhac|bai hat)\b/,
    cue:'Hai thể loại nào trong danh sách nhạc của em nghe khác nhau nhất?',
    edits:[[/\b(musical taste|taste in music|playlist) is ((?:quite |really |very )?)(?:varied|diverse)\b/i,'$1 is $2eclectic'],[/\ba (?:varied|diverse) taste in music\b/i,'an eclectic taste in music']],
    test:'My taste in music is quite varied.',priority:2
  },
  {
    source:'MUSIC',page:8,term:'a live performance',ipa:'/ə laɪv pəˈfɔːməns/',meaning:'màn biểu diễn trực tiếp',
    tip:'Trong “a live performance”, “live” là tính từ và được đọc là /laɪv/.',
    match:/\b(?:a live (?:show|music show|concert)|see (?:the band|my favourite singer) live|live music|concerts?|buoi bieu dien truc tiep|nhac song)\b/,
    exclude:/\b(?:live music videos?|live streams?|live sports?|comedy shows?|tv shows?|nhac song ca|(?:on|watching) tv)\b/,
    cue:'Nếu so với bản thu, điều gì ở buổi diễn khiến em chú ý nhất?',
    forms:/(?:a )?live performances?/,
    edits:[[/\ba live (?:music )?show\b/i,'a live performance'],[/\blive concerts\b/i,'live performances']],
    test:'I sometimes go to a live music show at weekends.',priority:1
  },
  {
    source:'MUSIC',page:13,term:'strumming patterns',ipa:'/ˈstrʌmɪŋ ˈpætənz/',meaning:'các kiểu quạt dây đàn theo nhịp',
    tip:'Dùng “practise different strumming patterns” khi tập các kiểu quạt dây đàn.',
    match:/\b(?:(?:different )?ways (?:of strumming|to strum)|strumming (?:the strings|rhythms)|strum (?:the |my )?(?:guitar|ukulele)|quat day (?:dan|guitar)|dieu quat)\b/,
    context:/\b(?:guitar|ukulele|ghi ta|dan)\b/,
    cue:'Em thấy kiểu quạt dây nào khó giữ đúng nhịp nhất?',
    forms:/strumming patterns?/,
    edits:[[/\bways (?:of strumming|to strum)(?: the (?:strings|guitar))?(?=[,.!?]|$)/i,'strumming patterns']],
    test:'I play the guitar and practise different ways of strumming.',priority:3
  },
  {
    source:'MUSIC',page:9,term:'an unplugged version',ipa:'/ən ʌnˈplʌɡd ˈvɜːʃn/',meaning:'bản phối dùng nhạc cụ mộc',
    tip:'Dùng “an unplugged version of” trước tên bài hát.',
    match:/\b(?:acoustic (?:covers?|versions?|arrangements?)|unplugged (?:covers?|recordings?)|ban (?:phoi |cover )?acoustic|ban phoi moc)\b/,
    cue:'Cùng một bài hát, bản phối mộc làm em nghe rõ điều gì hơn?',
    forms:/(?:an )?unplugged versions?/,
    edits:[[/\ban acoustic version\b/i,'an unplugged version'],[/\bacoustic versions\b/i,'unplugged versions']],
    test:'I often listen to an acoustic version of my favourite song.',priority:2
  },
  {
    source:'MUSIC',page:9,term:'get goosebumps',ipa:'/ɡet ˈɡuːsbʌmps/',meaning:'nổi da gà vì xúc động',
    tip:'“I get goosebumps” nhấn mạnh phản ứng của em. “It gives me goosebumps” nhấn mạnh thứ gây ra cảm giác ấy.',
    match:/\b(?:i get chills|gives? me chills|sends? shivers down my spine|noi da ga)\b/,
    context:/\b(?:music|songs?|singer|sings?|vocals?|voice|melody|concert|chorus|notes?|guitar|piano|nhac|hat|giong ca)\b/,
    exclude:/\b(?:cold|flu|horror|sick|lanh|bi om)\b/,
    cue:'Giọng hát hay đoạn nhạc nào khiến em nổi da gà? Lúc ấy em cảm thấy thế nào?',
    forms:/(?:get|gets|got|getting|give me|gives me|gave me) goosebumps/,
    edits:[[/\bI get chills\b/i,'I get goosebumps'],[/\bgives me chills\b/i,'gives me goosebumps']],
    test:'I listen to live music and I get chills when the singer hits that high note.',priority:3
  },
  {
    source:'MEMORY',page:2,term:'a vivid memory',ipa:'/ə ˈvɪvɪd ˈmeməri/',meaning:'một ký ức rõ nét',
    tip:'Sau “a vivid memory of” dùng danh từ hoặc động từ thêm -ing.',
    match:/\b(?:a (?:very |really )?clear memory of|i (?:can )?(?:still )?remember (?:it|that day|that moment|the first time) (?:very |so )?clearly|remember every detail|i can still picture|nho (?:rat ro|nhu in|ro mon mot|nhu moi hom qua)|van nho ro)\b/,
    exclude:/\b(?:hazy|vague|fuzzy|mo ho|khong nho ro)\b/,
    cue:'Trong ký ức đó, có hình ảnh hoặc âm thanh nào em vẫn nhớ rõ?',
    forms:/(?:a )?vivid memor(?:y|ies)/,
    edits:[[/\ba (?:very |really )?clear memory of\b/i,'a vivid memory of'],[/\bI (?:can )?(?:still )?remember (it|that day|that moment) (?:very |so )?clearly\b/i,'I have a vivid memory of $1']],
    test:'I have a very clear memory of flying kites with my cousins.',priority:3
  },
  {
    source:'MEMORY',page:2,term:'a vague memory',ipa:'/ə veɪɡ ˈmeməri/',meaning:'một ký ức mơ hồ',
    tip:'“I have a vague memory of” dùng khi em còn nhớ đôi chút nhưng các chi tiết không rõ.',
    match:/\b(?:a (?:faint|hazy|fuzzy|blurred) memory|i (?:can )?(?:only |just )?(?:vaguely|barely) remember|i (?:can )?only remember bits|nho (?:mang mang|mo ho|lo mo)|chi nho mang mang)\b/,
    exclude:/\b(?:remember every detail|as clear as day|nho nhu in)\b/,
    cue:'Em còn nhớ được chi tiết nào, dù chỉ là một hình ảnh thoáng qua?',
    forms:/(?:a )?vague memor(?:y|ies)/,
    edits:[[/\ba (?:faint|hazy|fuzzy|blurred) memory\b/i,'a vague memory'],[/\bI (?:can )?(?:only |just )?(?:vaguely|barely) remember (?=(?:[a-z]+ing|my|the|that day|it)\b)/i,'I have a vague memory of ']],
    test:'I only vaguely remember collecting stickers at primary school.',priority:3
  },
  {
    source:'MEMORY',page:1,term:'jog my memory',ipa:'/dʒɒɡ maɪ ˈmeməri/',meaning:'gợi tôi nhớ lại một điều đã quên',
    tip:'Dùng “jog my memory” khi một gợi ý giúp em nhớ lại thông tin đã quên.',
    match:/\b(?:remind myself (?:of|what)|helps? me recall|refresh my memory|helps? me remember what|helps? me remember where|goi (?:cho )?em nho lai|giup em nho lai)\b/,
    exclude:/\b(?:memorise|memorize|learn by heart|hoc thuoc)\b/,
    cue:'Em dựa vào manh mối nào để nhớ lại điều vừa quên?',
    forms:/jog(?:s|ged|ging)? my memory/,
    edits:[[/\brefresh my memory\b/i,'jog my memory'],[/\bhelps me recall (what|where|how|when)\b/i,'jogs my memory about $1']],
    test:'I look through my old journal to refresh my memory.',priority:2
  },
  {
    source:'MEMORY',page:2,term:'come flooding back',ipa:'/kʌm ˈflʌdɪŋ bæk/',meaning:'ùa về trong tâm trí',
    tip:'Dùng “memories come flooding back” ở hiện tại hoặc “memories came flooding back” khi kể chuyện đã qua.',
    match:/\b(?:memories (?:all )?(?:come|came) back (?:to me )?(?:at once|all at once|suddenly)|all (?:my|those|the) (?:old |childhood )?memories (?:come|came) back|ki niem (?:cu )?ua ve|ky niem (?:cu )?ua ve|ky uc ua ve)\b/,
    cue:'Điều gì khiến ký ức ùa về? Hình ảnh nào hiện lên đầu tiên?',
    forms:/(?:come|came|comes|coming) flooding back/,
    edits:[[/\bmemories (?:all )?(come|came) back (?:to me )?(?:at once|all at once|suddenly)\b/i,'memories $1 flooding back'],[/\b(all (?:my|those|the) (?:old |childhood )?memories) (come|came) back\b/i,'$1 $2 flooding back']],
    test:'When I hear that song, all those memories come back.',priority:3
  }
];
