// Vocabulary for developing reasons, details, consequences and examples.
// The same matcher is used for selecting, marking and checking a retry.
export const language=[];
function item(term,ipa,meaning,tip,pattern){
  language.push({term,ipa:'/'+ipa+'/',meaning,tip,forms:new RegExp('\\b(?:'+(pattern?.source||term)+')\\b')});
}
item('work on my technique','wɜːk ɒn maɪ tekˈniːk','luyện kỹ thuật','Sau “work on”, nêu kỹ năng cụ thể em muốn cải thiện.',/work(?:s|ed|ing)? on (?:my|our|his|her|their|your) technique/);
item('get better at','ɡet ˈbetər ət','tiến bộ trong việc gì','Sau “at”, dùng danh từ hoặc V-ing.',/(?:get|gets|got|getting|gotten) better at/);
item('stay in shape','steɪ ɪn ʃeɪp','giữ cơ thể khỏe mạnh, cân đối','Nêu hoạt động trước rồi dùng “to stay in shape”.',/stay(?:s|ing|ed)? in shape/);
item('keep in touch','kiːp ɪn tʌtʃ','giữ liên lạc','Thêm “with” nếu em muốn nói rõ giữ liên lạc với ai.',/(?:keep|keeps|kept|keeping) in touch/);
item('cheer each other on','tʃɪər iːtʃ ˈʌðər ɒn','cổ vũ lẫn nhau','Dùng với chủ ngữ số nhiều, chẳng hạn “we”.',/cheer(?:s|ed|ing)? each other on/);
item('work as a team','wɜːk æz ə tiːm','phối hợp như một đội','Nêu một tình huống cần sự phối hợp của cả nhóm.',/work(?:s|ed|ing)? as a team/);
item('pick up new words','pɪk ʌp njuː wɜːdz','học thêm từ mới một cách tự nhiên','Thêm “from” để nói em học được từ đâu.',/pick(?:s|ed|ing)? up (?:a few |some |lots of )?new words/);
item('sing along to','sɪŋ əˈlɒŋ tuː','hát theo','Sau “to” là một bài hát hoặc bản nhạc.',/(?:sing|sings|sang|sung|singing) along to/);
item('lift my mood','lɪft maɪ muːd','giúp tâm trạng phấn chấn hơn','Nếu chủ ngữ là “it”, dùng “lifts”.',/lift(?:s|ing|ed)? (?:my|your|his|her|our|their) mood/);
item('follow the plot','ˈfɒləʊ ðə plɒt','theo dõi và hiểu cốt truyện','Thử dùng “easy” hoặc “hard to follow the plot”.',/follow(?:s|ed|ing)? (?:the|a) plot/);
item('a plot twist','ə plɒt twɪst','tình tiết bất ngờ làm thay đổi câu chuyện','Nói thêm điều khiến em bất ngờ, tránh kể hết kết phim.',/(?:a |the )?(?:unexpected |surprising )?plot twists?/);
item('pick up on clues','pɪk ʌp ɒn kluːz','nhận ra các manh mối','“Pick up on” nhấn mạnh việc nhận ra chi tiết khó thấy.',/pick(?:s|ed|ing)? up on (?:the |little |small |tiny |subtle )?clues/);
item('plan ahead','plæn əˈhed','tính trước, lên kế hoạch trước','Nêu điều gì có thể xảy ra để giải thích vì sao em cần tính trước.',/plan(?:s|ned|ning)? ahead/);
item('come up with','kʌm ʌp wɪð','nghĩ ra','Sau “with” là ý tưởng, kế hoạch hoặc giải pháp.',/(?:come|comes|came|coming) up with/);
item('put my thoughts into words','pʊt maɪ θɔːts ˈɪntə wɜːdz','diễn đạt suy nghĩ thành lời','“Thoughts” và “words” thường ở số nhiều trong cụm này.',/put(?:s|ting)? (?:my|your|his|her|our|their) thoughts into words/);
item('pay attention to detail','peɪ əˈtenʃən tə ˈdiːteɪl','chú ý đến từng chi tiết','Dùng “detail” ở số ít khi nói về tính tỉ mỉ.',/(?:pay|pays|paid|paying) (?:close |more )?attention to (?:the |small |little )?details?/);
item('put the finishing touches on','pʊt ðə ˈfɪnɪʃɪŋ ˈtʌtʃɪz ɒn','hoàn thiện những chi tiết cuối cùng','Sau “on” là sản phẩm em đang hoàn thiện.',/put(?:s|ting)? (?:the |some )?finishing touches (?:on|to)/);
item('play by ear','pleɪ baɪ ɪə','chơi nhạc bằng cách nghe và bắt chước','Có thể đặt tên bài hát giữa “play” và “by ear”.',/play(?:s|ed|ing)? (?:(?:a |the |it |that )?(?:tune |song |melody )?)by ear/);
item('cut out','kʌt aʊt','cắt bỏ phần không cần thiết','Khi dùng “it”, nói “cut it out”.',/cut(?:s|ting)? (?:it |them )?out/);
item('put together','pʊt təˈɡeðə','ghép các phần lại với nhau','Có thể nói “put the pieces together”.',/put(?:s|ting)? (?:(?:the |my )?(?:it |them |pieces |clips |parts |shots ))?together/);
item('get my ideas across','ɡet maɪ aɪˈdɪəz əˈkrɒs','truyền đạt ý của mình','Nếu muốn nói rõ người nghe, thêm “to” và người đó.',/(?:get|gets|got|getting) (?:my|our|your|his|her|their) ideas? across/);
item('set aside','set əˈsaɪd','dành riêng thời gian hoặc tiền','Nói “set aside” rồi thêm khoảng thời gian hay số tiền cụ thể.',/set(?:s|ting)? (?:some time |time )?aside/);
item('fit it in','fɪt ɪt ɪn','thu xếp thời gian để làm việc đó','Dùng “it” thay cho hoạt động em vừa nhắc.',/fit(?:s|ted|ting)? (?:it|that) in/);
item('save up for','seɪv ʌp fɔː','để dành tiền cho','Sau “for” là thứ em muốn mua hoặc chi phí cần trả.',/sav(?:e|es|ed|ing) up for/);
item('get started','ɡet ˈstɑːtɪd','bắt đầu thực hiện','Dùng “get started by” và V-ing để nói bước đầu tiên.',/(?:get|gets|got|getting) started/);
item('give me a sense of achievement','ɡɪv mi ə sens əv əˈtʃiːvmənt','cho mình cảm giác đã làm được điều gì đó','Dùng “gives” sau chủ ngữ là một hoạt động ở dạng V-ing.',/(?:give|gives|gave|given|giving) (?:me|us|him|her|them|you) a sense of achievement/);
item('set my own schedule','set maɪ əʊn ˈʃedjuːl','tự sắp xếp lịch của mình','Dùng “own” để nhấn mạnh quyền tự quyết.',/set(?:s|ting)? (?:my|our|your|his|her|their) own schedule/);
item('keep up a tradition','kiːp ʌp ə trəˈdɪʃən','duy trì một thói quen lâu đời','Có thể thêm “family” trước “tradition” khi nói về gia đình.',/(?:keep|keeps|kept|keeping) up (?:a |the |that |our )?(?:family )?tradition/);
item('pass on','pɑːs ɒn','truyền lại','Sau “pass on”, nói rõ kỹ năng hoặc niềm đam mê được truyền lại.',/pass(?:es|ed|ing)? (?:it |that )?on/);
item('take turns','teɪk tɜːnz','thay phiên nhau','Dùng “take turns” với V-ing để nói các em thay nhau làm gì.',/(?:take|takes|took|taken|taking) turns/);
item('put into practice','pʊt ˈɪntə ˈpræktɪs','đưa vào thực hành','Có thể nói “put what I learn into practice”.',/put(?:s|ting)? (?:\w+ ){0,5}into practice/);
item('free up time','friː ʌp taɪm','thu xếp để có thêm thời gian','Thêm “for” rồi nêu việc em muốn dành thời gian làm.',/fre(?:e|es|ed|eing) up (?:more |some |a little )?time/);
item('have some time to myself','hæv səm taɪm tə maɪˈself','có thời gian riêng cho mình','Dùng “to myself” nếu muốn nhấn mạnh khoảng thời gian không bị làm phiền.',/(?:have|has|had|having) (?:some |a little |more )?time to (?:myself|yourself|himself|herself)/);
item('get the timing right','ɡet ðə ˈtaɪmɪŋ raɪt','canh đúng thời điểm','“Timing” là chọn đúng lúc để thực hiện một động tác.',/(?:get|gets|got|getting) the timing right/);
item('build up my confidence','bɪld ʌp maɪ ˈkɒnfɪdəns','dần tự tin hơn','Dùng khi em tiến bộ từng chút một nhờ luyện tập.',/(?:build|builds|built|building) up (?:my |our |your |his |her |their )?confidence/);
item('keep me on my toes','kiːp mi ɒn maɪ təʊz','khiến mình luôn phải tập trung và phản ứng nhanh','Có thể dùng “keeps me on my toes” khi nói về một thử thách.',/(?:keep|keeps|kept|keeping) (?:me|you|him|her|us|them) on (?:my|your|his|her|our|their) toes/);
item('have a laugh','hæv ə lɑːf','cười đùa vui vẻ','Dùng với “with” để nói em cười đùa cùng ai.',/(?:have|has|had|having) a (?:good )?laugh/);
item('set a goal','set ə ɡəʊl','đặt mục tiêu','Thêm “of” và V-ing để nói rõ mục tiêu.',/set(?:s|ting)? (?:a |my |one |small |realistic )*(?:goals?)/);
item('make steady progress','meɪk ˈstedi ˈprəʊɡres','tiến bộ đều đặn','“Progress” ở đây không đếm được, không thêm “a”.',/(?:make|makes|made|making) steady progress/);
item('come in handy','kʌm ɪn ˈhændi','trở nên hữu ích đúng lúc','Dùng “would come in handy” cho một tình huống giả định.',/(?:come|comes|came|coming) in handy/);
item('talk things through','tɔːk θɪŋz θruː','cùng trao đổi kỹ để tìm cách giải quyết','Dùng “with” nếu em muốn nói rõ người cùng trao đổi.',/talk(?:s|ed|ing)? (?:things|it) through/);
