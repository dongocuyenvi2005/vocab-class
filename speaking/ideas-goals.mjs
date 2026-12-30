// The source and page identify the entry used in the lesson. Each edit
// paraphrases an expressed detail, leaving the rest of the answer in place.
export const entries=[
  {
    source:'STUDY',page:6,term:'a heavy workload',ipa:'/ə ˌhevi ˈwɜːkləʊd/',meaning:'khối lượng bài vở hoặc công việc lớn',
    tip:'Dùng “have a heavy workload” khi nói về lượng việc phải làm. “Homework” không đếm được.',
    match:/\b(?:a lot of (?:homework|schoolwork|assignments)|lots of (?:homework|schoolwork|assignments)|so much (?:schoolwork|homework)|too much (?:schoolwork|homework)|too many assignments|many assignments|a (?:huge|large) amount of homework|nhieu bai tap|qua tai vi bai vo|bai vo (?:qua )?nhieu)\b/,
    cue:'Vào hôm nhiều bài, em chọn việc nào để làm trước?',priority:2,
    edits:[[/\b(have|has|had|got) too much (?:schoolwork|homework)(?=[.!?,]|$)/i,'$1 a heavy workload'],
           [/\b(have|has|had|got|having|with|because of) (?:a lot of|lots of|a (?:huge|large) amount of) (?:schoolwork|homework|assignments)\b(?! (?:to (?:finish|complete|do|submit|hand in)|for (?:maths?|history|physics)))/i,'$1 a heavy workload'],
           [/\b(have|has|had|got) (?:so much (?:schoolwork|homework)|so many assignments) that\b/i,'$1 such a heavy workload that']],
    test:'I hardly have time to draw because I have a lot of homework this term.'
  },
  {
    source:'STUDY',page:1,term:'academic pressure',ipa:'/ˌækəˈdemɪk ˈpreʃə/',meaning:'áp lực học tập',
    tip:'Có thể nói “feel academic pressure” hoặc “be under academic pressure”.',
    match:/\b(?:pressure (?:from|of) (?:my |the )?(?:schoolwork|school|studies|exams?|tests?|homework)|(?:exam|school) pressure|pressure to (?:get|achieve) (?:high|good|better) (?:grades|marks|scores)|stress from (?:schoolwork|exams?|my studies)|(?:stressed|anxious|worried) (?:out )?(?:about|by|over) (?:my |the |upcoming )?(?:exams?|grades|schoolwork|studies|tests?)|ap luc (?:hoc (?:hanh|tap)|thi cu|diem so)|cang thang vi (?:thi cu|bai vo|viec hoc))\b/,
    cue:'Phần nào của việc học gây áp lực nhất cho em?',priority:3,
    edits:[[/\b(?:the )?pressure (?:from|of) (?:my |the )?(?:schoolwork|school|studies)\b(?! (?:work|exams?|tests?|assignments?))/i,'academic pressure'],
           [/\b(?:school pressure|stress from (?:schoolwork|my studies))\b/i,'academic pressure'],
           [/\b(?:stressed out|stressed) (?:about|by) (?:my )?(?:studies|schoolwork)\b/i,'under academic pressure']],
    test:'I go running to take my mind off the pressure of schoolwork.'
  },
  {
    source:'STUDY',page:2,term:'meet a deadline',ipa:'/miːt ə ˈdedlaɪn/',meaning:'hoàn thành công việc đúng hạn',
    tip:'“Meet” có dạng quá khứ là “met”. Dùng “meet my deadlines” khi có nhiều hạn nộp.',
    match:/\b(?:finish(?:ing|ed)? (?:my |the )?(?:assignments?|essays?|homework|projects?|reports?) (?:on time|before (?:the |my )?deadline)|hand(?:ing|ed)? (?:it |them )?in (?:my |the )?(?:assignments? |homework )?on time|(?:tight|approaching|upcoming) deadlines?|(?:meet|make|hit)(?:ing)? (?:a |my |the )?deadlines?|kip (?:han|deadline)|nop (?:bai )?dung han)\b/,
    forms:/(?:meet|meets|meeting|met) (?:(?:a|my|the|our|its|each|every) )?(?:tight )?deadlines?/,
    cue:'Khi sắp đến hạn nộp, em thường đổi lịch buổi tối thế nào?',priority:3,
    edits:[[/\bfinish (my|the) (assignment|essay|project|report) on time\b/i,'meet the deadline for $1 $2'],
           [/\bfinish (my|the) (assignments|essays|projects|reports) on time\b/i,'meet the deadlines for $1 $2'],
           [/\bfinish my homework on time\b/i,'meet the deadline for my homework'],
           [/\b(make|hit) (a|my|the) (deadlines?)\b/i,'meet $2 $3']],
    test:'I skip football practice if I need to finish my essay on time.'
  },
  {
    source:'STUDY',page:1,term:'brush up on',ipa:'/brʌʃ ˈʌp ɒn/',meaning:'ôn lại kiến thức hoặc kỹ năng đã học',
    tip:'“Brush up on” đi với nội dung em từng học và muốn ôn lại.',
    match:/\b(?:(?:review|revise|revising|reviewing|refresh|go over|going over) (?:my |the |some )?(?:(?:english|french|spanish|japanese|korean|maths?|physics|history|old|basic) )?(?:grammar|vocabulary|formulas|formulae|basics|lessons?|tenses|words|pronunciation|english|french|maths?|spanish|japanese|korean)|on lai (?:kien thuc|bai|tu vung|tieng anh|ngu phap|cong thuc)|hoc lai (?:tu vung|ngu phap))\b/,
    forms:/brush(?:es|ed|ing)? up on/,priority:2,
    cue:'Có phần nào em từng học rồi nhưng cứ phải ôn lại mới nhớ không?',
    edits:[[/\b(?:review|revise|go over) (?=(?:my |the |some )?(?:(?:English|French|Spanish|Japanese|Korean|maths?|physics|history|old|basic) )?(?:grammar|vocabulary|formulas|formulae|basics|tenses|pronunciation|English|French|maths?|Spanish|Japanese|Korean)\b)/i,'brush up on '],
           [/\b(?:reviewing|revising|going over) (?=(?:my |the |some )?(?:grammar|vocabulary|formulas|formulae|basics|tenses|pronunciation|English|French|maths?|Spanish|Japanese|Korean)\b)/i,'brushing up on ']],
    test:'I review my English grammar before I start my writing homework.'
  },
  {
    source:'STUDY',page:8,term:'stay focused',ipa:'/steɪ ˈfəʊkəst/',meaning:'duy trì sự tập trung',
    tip:'Dùng “stay focused on” trước một nhiệm vụ cụ thể.',
    match:/\b(?:concentrate (?:better|more easily|for longer)|focus (?:better|more easily|for longer)|keep (?:my )?concentration|pay attention for longer|helps? me (?:to )?(?:concentrate|focus)|makes? it easier to (?:concentrate|focus)|(?:de |giup em )?tap trung (?:hon|lau hon|hoc bai|lam bai)|de tap trung)\b/,
    forms:/stay(?:s|ed|ing)? focus(?:s)?ed/,priority:2,
    cue:'Khi tập trung hơn, em thấy phần việc nào dễ làm hơn hẳn?',
    edits:[[/\b(?:focus|concentrate|pay attention) for longer\b/i,'stay focused for longer'],
           [/\b(?:focus|concentrate) more easily\b/i,'stay focused more easily'],
           [/\b(helps? me (?:to )?|makes? it easier to )(?:concentrate|focus)\b(?! better)/i,'$1stay focused'],
           [/\bI can (?:focus|concentrate) better\b/i,'I find it easier to stay focused']],
    test:'I study in the library because I can concentrate better there.'
  },
  {
    source:'STUDY',page:8,term:'avoid distractions',ipa:'/əˈvɔɪd dɪˈstrækʃənz/',meaning:'tránh những thứ làm mình mất tập trung',
    tip:'Sau “avoid” dùng danh từ hoặc động từ thêm “-ing”, như “avoid checking my phone”.',
    match:/\b(?:avoid (?:being |getting )?distracted|(?:so|because|that way) i (?:dont|wont|do not|will not) get distracted|(?:fewer|less|no|without any) distractions|keep (?:myself|me) from getting distracted|tranh (?:bi )?(?:xao nhang|mat tap trung|phan tam)|de khong bi (?:phan tam|mat tap trung|xao nhang))\b/,
    forms:/avoid(?:s|ed|ing)? distractions/,priority:3,
    cue:'Điều gì dễ làm em phân tâm nhất và em tránh nó bằng cách nào?',
    edits:[[/\bavoid (?:being |getting )?distracted\b/i,'avoid distractions'],
           [/\bso I (?:don['’]t|won['’]t|do not|will not) get distracted\b/i,'so I can avoid distractions'],
           [/\bto keep myself from getting distracted\b/i,'to avoid distractions']],
    test:'I put my phone away while I study so I don’t get distracted.'
  },
  {
    source:'STUDY',page:8,term:'brainstorm ideas',ipa:'/ˈbreɪnstɔːm aɪˈdɪəz/',meaning:'cùng nghĩ ra nhiều ý tưởng',
    tip:'Dùng “brainstorm ideas for” trước tên bài viết hoặc dự án cần tìm ý.',
    context:/\b(?:we|our group|with (?:my |some )?(?:friends?|classmates?|team)|together|chung|cung|nhom|voi ban)\b/,
    match:/\b(?:(?:come up with|think of|think up|generate|discuss|share|exchange) (?:new |different |possible |lots of )?ideas|dong nao|cung (?:nghi|tim) y|len y tuong|trao doi y tuong)\b/,
    forms:/brainstorm(?:s|ed|ing)? (?:new |different |possible )?ideas/,priority:2,
    cue:'Lần gần đây nhất, mỗi bạn trong nhóm đã góp một ý gì?',
    edits:[[/\b(?:come up with|think of|think up|generate) ((?:new |different |possible )?ideas)\b/i,'brainstorm $1']],
    test:'I like studying with my friends because we can think of ideas for our essays together.'
  },
  {
    source:'STUDY',page:8,term:'fill in knowledge gaps',ipa:'/fɪl ɪn ˈnɒlɪdʒ ɡæps/',meaning:'bổ sung những phần kiến thức còn thiếu',
    tip:'Với một môn cụ thể, thử dùng “fill in the gaps in my knowledge of” rồi nêu tên môn.',
    match:/\b(?:gaps in (?:my|our) (?:knowledge|understanding)|fill (?:in )?(?:my |our |the )?knowledge gaps|(?:help|helps) (?:me|each other) (?:understand|learn) (?:the )?(?:parts|topics|things|bits) (?:i|we) (?:missed|didnt understand|did not understand)|lap (?:day )?lo hong kien thuc|bu dap kien thuc|phan (?:em|minh) (?:bi hong|con yeu|chua hieu))\b/,
    forms:/fill(?:s|ed|ing)? (?:in )?(?:(?:the |my |our )?knowledge gaps|(?:the |any )?gaps in (?:my|our) knowledge)/,priority:3,
    cue:'Chọn một phần em chưa hiểu và kể cách em đã hiểu ra.',
    edits:[[/\b(?:cover|close) (?:the )?gaps in (my|our) knowledge\b/i,'fill in the gaps in $1 knowledge'],
           [/\bunderstand (?:the )?(?:parts|topics|things|bits) (?:I|we) (?:missed|didn['’]t understand|did not understand) in class\b/i,'fill in knowledge gaps from class'],
           [/\bunderstand (?:the )?(?:parts|topics|things|bits) (?:I|we) (?:missed|didn['’]t understand|did not understand)\b/i,'fill in knowledge gaps']],
    test:'We revise in pairs and help each other understand the parts we missed in class.'
  },
  {
    source:'STUDY',page:2,term:'fall behind',ipa:'/fɔːl bɪˈhaɪnd/',meaning:'tụt lại so với tiến độ học',
    tip:'Nói “fall behind in maths” hoặc “fall behind with my schoolwork”.',
    match:/\b(?:get(?:ting)? behind (?:in|on|with) (?:my )?(?:homework|classwork|schoolwork|studies|maths?|english)|(?:cant|cannot|struggle to|find it hard to) keep up with (?:the class|my classmates|my schoolwork)|tut lai|khong theo kip (?:bai|lop|ban be)|cham tien do hoc)\b/,
    forms:/(?:fall|falls|fell|fallen|falling) behind/,priority:3,
    cue:'Khi thấy mình chậm hơn tiến độ trên lớp, em ôn phần nào trước?',
    edits:[[/\bget behind (?=(?:in|on|with) (?:my )?(?:homework|classwork|schoolwork|studies|maths?|English)\b)/i,'fall behind '],
           [/\bgetting behind (?=(?:in|on|with) (?:my )?(?:homework|classwork|schoolwork|studies|maths?|English)\b)/i,'falling behind ']],
    test:'If I miss a few lessons, I get behind in maths.'
  },
  {
    source:'STUDY',page:7,term:'pay off',ipa:'/peɪ ˈɒf/',meaning:'mang lại kết quả xứng đáng với công sức',
    tip:'Cho “my hard work” hoặc “all that practice” làm chủ ngữ. Dạng quá khứ là “paid off”.',
    match:/\b(?:(?:hard work|practice|practise|effort|revision|training|studying) (?:finally |really |eventually )?(?:worked|was worth it|brought results|made a difference|started to show results)|cong suc (?:duoc den dap|co ket qua)|no luc (?:co ket qua|duoc den dap))\b/,
    forms:/(?:pay|pays|paying|paid) off/,priority:3,
    cue:'Dấu hiệu cụ thể nào cho em biết công sức bỏ ra đã có kết quả?',
    edits:[[/\b(hard work|practice|effort|revision|training|studying) ((?:finally |really |eventually )?)(?:worked|was worth it|brought results|made a difference)\b/i,'$1 $2paid off'],
           [/\b(hard work|practice|effort|revision|training|studying) started to show results\b/i,'$1 started to pay off']],
    test:'I could finally follow the whole podcast, so all that practice was worth it.'
  },
  {
    source:'STUDY',page:9,term:'a night owl',ipa:'/ə ˈnaɪt aʊl/',meaning:'người hay thức khuya và tỉnh táo về đêm',
    tip:'“I’m a night owl” diễn tả thói quen. Nếu chỉ thức khuya một lần để ôn thi, hãy nói “I stayed up late”.',
    match:/\b(?:(?:naturally |usually |always )?(?:feel|am|im) (?:most |more |wide )?(?:alert|awake|productive|energetic|active) (?:late )?at night|(?:work|study|focus|concentrate) best (?:late )?at night|a night person|cu dem|tinh tao (?:nhat|hon) (?:vao )?(?:buoi toi|ban dem|ve dem))\b/,
    exclude:/\b(?:yesterday|last night|just once|only once|not usually|toi qua|dem qua|chi mot lan)\b/,priority:2,
    cue:'Vào giờ đó, việc nào em làm dễ hơn hẳn so với ban ngày?',
    edits:[[/\ba night person\b/i,'a night owl']],
    test:'I’m a night person, so I usually study after dinner.'
  },
  {
    source:'DREAM',page:3,term:'gain hands-on experience',ipa:'/ɡeɪn ˌhændz ˈɒn ɪkˈspɪəriəns/',meaning:'tích lũy kinh nghiệm qua việc trực tiếp thực hành',
    tip:'“Experience” mang nghĩa kinh nghiệm nên không cần “an”. Dùng “in” để nêu lĩnh vực thực hành.',
    match:/\b(?:(?:get|getting|gain|gaining|got|build up) (?:some |more )?(?:real world|real life|practical|workplace|first hand) experience|(?:learn|learning) by doing|kinh nghiem (?:lam viec )?thuc te|hoc qua thuc hanh|trai nghiem thuc te)\b/,
    forms:/gain(?:s|ed|ing)? (?:some |more )?hands on experience/,priority:3,
    cue:'Có việc gì em chỉ hiểu rõ sau khi tự tay làm thử?',
    edits:[[/\b(?:get|gain|build up) ((?:some |more )?)(?:real[- ]world|real[- ]life|practical|workplace|first[- ]hand) experience\b/i,'gain $1hands-on experience'],
           [/\b(?:getting|gaining) ((?:some |more )?)(?:real[- ]world|real[- ]life|practical|workplace|first[- ]hand) experience\b/i,'gaining $1hands-on experience'],
           [/\bgot ((?:some |more )?)(?:real[- ]world|real[- ]life|practical|workplace|first[- ]hand) experience\b/i,'gained $1hands-on experience']],
    test:'I work at a café on Saturdays to get some practical experience.'
  },
  {
    source:'DREAM',page:4,term:'a stepping stone',ipa:'/ə ˈstepɪŋ stəʊn/',meaning:'bước đệm để tiến tới mục tiêu lớn hơn',
    tip:'Dùng “a stepping stone to” rồi thêm danh từ hoặc động từ đuôi “-ing”.',
    match:/\b(?:(?:a |an |my |the )?(?:first|small|useful|important) step (?:towards?|to) (?:a |my |becoming|working|getting|starting|opening|building|running)|buoc dem (?:de|cho|toi)|buoc dau tien de (?:tro thanh|lam viec|mo|khoi nghiep))\b/,
    forms:/(?:(?:a|an|my|the) )?(?:first |small |useful |important )?stepping stone/,priority:3,
    cue:'Từ việc em đang làm tới mục tiêu đó, em còn cần học thêm kỹ năng nào?',
    edits:[[/\b(a|an|my|the) (first|small|useful|important) step towards?\b/i,'$1 $2 stepping stone to']],
    test:'I see editing short videos as an important step towards becoming a filmmaker.'
  },
  {
    source:'DREAM',page:12,term:'transferable skills',ipa:'/trænsˈfɜːrəbl skɪlz/',meaning:'kỹ năng áp dụng được ở nhiều công việc hoặc hoàn cảnh',
    tip:'Nêu một “transferable skill” rồi chỉ ra hai việc khác nhau cần đến kỹ năng đó.',
    match:/\b(?:skills (?:that )?(?:i|we|you) can (?:also )?(?:use|apply) (?:in|to|across) (?:other|different|many|multiple|various) (?:jobs|careers|fields|situations|roles)|(?:ky|ki) nang (?:co the )?(?:ap dung|dung) (?:duoc )?(?:cho|trong|o) nhieu (?:viec|linh vuc|cong viec))\b/,
    cue:'Thử chọn một kỹ năng em luyện ngoài giờ và kể lúc em dùng nó ở một nơi khác.',priority:3,
    edits:[[/\bskills (?:that )?(?:I|we|you) can (?:also )?(?:use|apply) (?:in|to|across) (?:other|different|many|multiple|various) (?:jobs|careers|fields|situations|roles)\b/i,'transferable skills']],
    test:'Helping out at the shop gives me skills I can use in other jobs.'
  },
  {
    source:'DREAM',page:8,term:'for a living',ipa:'/fər ə ˈlɪvɪŋ/',meaning:'làm nghề gì để kiếm sống',
    tip:'Đặt “for a living” sau hoạt động em muốn làm thành nghề, như “design clothes for a living”.',
    match:/\b(?:as (?:my |a )(?:full time |future )?(?:job|career|profession)|turn (?:this|it|my hobby) into a career|make a living (?:from|by)|kiem song bang|lam nghe (?:chinh|sau nay)|bien so thich thanh nghe nghiep)\b/,
    exclude:/\b(?:just for fun|only for fun|only a hobby|side job|as a side hustle|extra pocket money|chi la so thich|chi de vui)\b/,priority:3,
    cue:'Nếu làm việc này để kiếm sống, điều gì sẽ khác so với lúc em làm cho vui?',
    edits:[[/\b(do (?:it|this|that)|write|paint|draw|sing|dance|design clothes|make videos|edit videos|take photos|play (?:football|music|the guitar)|teach (?:English|maths)) as (?:my |a )(?:future )?(?:job|career|profession)\b/i,'$1 for a living']],
    test:'I practise drawing every evening because I want to do it as my job.'
  },
  {
    source:'DREAM',page:8,term:'start my own business',ipa:'/stɑːt maɪ əʊn ˈbɪznəs/',meaning:'tự mở cơ sở kinh doanh',
    tip:'“Start my own business” nhấn mạnh lúc bắt đầu, còn “run my own business” nói về việc điều hành.',
    match:/\b(?:(?:set up|open|launch|start) (?:a |my )(?:new |own )?(?:business|company|shop|store|bakery|cafe)|(?:khoi nghiep|tu kinh doanh|mo (?:quan|tiem|cua hang|cong ty)(?: rieng)?))\b/,
    forms:/(?:start|started|starting) my own business/,priority:3,
    cue:'Nếu tự kinh doanh, em muốn thử bán sản phẩm hoặc dịch vụ nào đầu tiên?',
    edits:[[/\b(?:set up|open|launch) my (?:own )?business\b/i,'start my own business'],
           [/\bstart my business\b/i,'start my own business']],
    test:'I take baking classes because I want to set up my own business.'
  },
  {
    source:'DREAM',page:1,term:'job security',ipa:'/dʒɒb sɪˈkjʊərəti/',meaning:'sự ổn định, ít nguy cơ mất việc',
    tip:'Dùng “offer job security” để nói về mức độ ổn định mà một nghề mang lại.',
    match:/\b(?:(?:a |more )?stable (?:job|employment)|a secure job|job stability|risk of losing my job|(?:cong viec|viec lam|nghe nghiep) on dinh|so mat viec)\b/,
    priority:2,cue:'Với em, điều gì ở một công việc ổn định đáng giá nhất?',
    edits:[[/\bjob stability\b/i,'job security'],[/\b(want|need|value) (?:a stable job|a secure job|stable employment)\b/i,'$1 job security']],
    test:'I spend my weekends preparing for a career in teaching because I value job stability.'
  },
  {
    source:'ADVERTISEMENT',page:6,term:'a nuisance',ipa:'/ə ˈnjuːsəns/',meaning:'điều gây phiền toái',
    tip:'Dùng “be a nuisance” để nói điều gì làm phiền em. Giữ mạo từ “a” kể cả trong “ads are a nuisance”.',
    context:/\b(?:ads?|adverts?|advertisements?|advertising|commercials?|quang cao)\b/,
    match:/\b(?:(?:really |so |very )?(?:annoying|irritating|intrusive|distracting)|(?:interrupt|interrupts|interrupting) (?:my|the|me)|(?:cant|cannot|no way to) skip|(?:lam )?phien (?:phuc|toai)|(?:bi )?gian doan|kho chiu|khong (?:the )?bo qua)\b/,
    exclude:/\b(?:dont mind|do not mind|not (?:that |very |really )?(?:annoying|irritating|intrusive)|khong thay phien)\b/,priority:3,
    cue:'Quảng cáo chen vào lúc nào khiến em thấy phiền nhất?',
    edits:[[/\b((?:ads?|advertisements?|adverts?|commercials?|they) (?:are|can be)|(?:it|advertising) (?:is|can be)) (?:really |so |very )?(?:annoying|irritating)\b/i,'$1 a nuisance']],
    test:'I like watching clips on YouTube, but the ads are really annoying.'
  },
  {
    source:'ADVERTISEMENT',page:1,term:'a catchy jingle',ipa:'/ə ˈkætʃi ˈdʒɪŋɡl/',meaning:'đoạn nhạc quảng cáo ngắn, dễ nhớ',
    tip:'“Jingle” là nhạc quảng cáo. Với bài hát thông thường, có thể dùng “tune” hoặc “melody”.',
    context:/\b(?:ads?|adverts?|advertisements?|commercials?|jingles?|quang cao)\b/,
    match:/\b(?:(?:a )?(?:catchy|memorable) (?:little |short )?(?:tune|melody|song)|(?:tune|melody|song|music) (?:gets stuck|sticks|is stuck) in my head|(?:cant|cannot) stop humming|(?:nhac|giai dieu)(?: quang cao)? (?:rat )?(?:bat tai|de nho))\b/,
    cue:'Sau khi xem xong, em nhớ giai điệu, lời hát hay tên sản phẩm rõ nhất?',priority:3,
    edits:[[/\ba (?:catchy|memorable) (?:little |short )?(?:tune|melody|song)\b/i,'a catchy jingle']],
    test:'I sometimes remember an advert just because it has a catchy tune.'
  },
  {
    source:'ADVERTISEMENT',page:3,term:'sponsored posts',ipa:'/ˈspɒnsəd pəʊsts/',meaning:'bài đăng được nhãn hàng tài trợ',
    tip:'Dùng “a sponsored post” cho một bài đăng và “sponsored posts” cho nhiều bài.',
    match:/\b(?:paid (?:promotional )?posts?|posts? (?:paid for|sponsored) by (?:a |the )?(?:brands?|companies|company)|(?:influencers?|creators?) (?:get|are) paid to (?:post|promote|review)|bai (?:viet|dang) (?:duoc )?tai tro|nhan tien (?:de )?dang bai)\b/,
    forms:/sponsored posts?/,priority:2,
    cue:'Chi tiết nào giúp em nhận ra một bài đăng có tài trợ?',
    edits:[[/\bpaid (?:promotional )?(posts?)\b/i,'sponsored $1']],
    test:'I see a lot of paid promotional posts when I scroll through Instagram.'
  },
  {
    source:'ADVERTISEMENT',page:7,term:'buy on impulse',ipa:'/baɪ ɒn ˈɪmpʌls/',meaning:'mua một cách bốc đồng, chưa kịp cân nhắc',
    tip:'Đặt món đồ sau “buy”, chẳng hạn “I bought it on impulse”.',
    match:/\b(?:(?:buy|bought|buying) (?:things|stuff|it|something|them|clothes|products) (?:without (?:really )?thinking(?: twice)?|impulsively)|(?:impulsively )?(?:buy|bought|buying) on a whim|mua (?:hang |do )?(?:theo cam tinh|ngau hung|khong suy nghi|mot cach boc dong))\b/,
    forms:/(?:buy|buys|bought|buying) (?:[a-z]+ ){0,4}on impulse/,priority:3,
    cue:'Lúc đó điều gì khiến em quyết định mua ngay, và sau đó em thấy thế nào?',
    edits:[[/\b(buy|bought|buying) (things|stuff|it|something|them|clothes|products) (?:without (?:really )?thinking(?: twice)?|impulsively)\b(?! about)/i,'$1 $2 on impulse']],
    test:'Sometimes I buy clothes without thinking twice when I see a discount online.'
  },
  {
    source:'ADVERTISEMENT',page:2,term:'misleading claims',ipa:'/ˌmɪsˈliːdɪŋ kleɪmz/',meaning:'những lời quảng cáo gây hiểu lầm',
    tip:'Có thể dùng “make misleading claims about” để nêu điều mà quảng cáo khiến người xem hiểu sai.',
    context:/\b(?:ads?|adverts?|advertisements?|advertising|brands?|commercials?|products?|quang cao|nhan hang|san pham)\b/,
    match:/\b(?:claims (?:that |which )?(?:mislead|give (?:people|viewers|customers|us) the wrong idea)|(?:exaggerated|deceptive|untrue) claims|(?:exaggerate|exaggerates|overstate|overstates) (?:the )?benefits|promise(?:s)? (?:too much|impossible results)|thoi phong (?:cong dung|hieu qua)|(?:quang cao|tuyen bo) (?:sai su that|gay hieu lam))\b/,
    cue:'Quảng cáo khiến người xem kỳ vọng điều gì mà sản phẩm khó làm được?',priority:3,
    edits:[[/\bclaims (?:that |which )?(?:mislead (?:people|viewers|customers|us)|give (?:people|viewers|customers|us) the wrong idea)\b/i,'misleading claims']],
    test:'I check reviews because some ads make claims that give people the wrong idea.'
  },
  {
    source:'ADVERTISEMENT',page:1,term:'target audience',ipa:'/ˈtɑːɡɪt ˈɔːdiəns/',meaning:'nhóm người mà nội dung hướng tới',
    tip:'Dùng “my target audience” khi nói về nhóm người em muốn tiếp cận bằng nội dung của mình.',
    match:/\b(?:(?:the )?(?:people|viewers|readers|audience) (?:that )?(?:i|we) (?:want|hope|try|aim) to reach|who (?:my|our|the) (?:videos?|posts?|adverts?|ads?|content) (?:is|are) (?:aimed at|meant for)|doi tuong (?:nguoi xem|khach hang)|nhom (?:nguoi xem|doc gia) (?:em )?(?:huong toi|nham toi))\b/,
    priority:3,cue:'Em chọn cách nói hoặc hình ảnh thế nào để hợp với nhóm người xem đó?',
    edits:[[/\bthe (?:people|viewers|readers|audience) (?:that )?I (?:want|hope|try|aim) to reach\b/i,'my target audience'],
           [/\bthe (?:people|viewers|readers|audience) (?:that )?we (?:want|hope|try|aim) to reach\b/i,'our target audience']],
    test:'When I edit videos, I think about the people I want to reach.'
  },
];
