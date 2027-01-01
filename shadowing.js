(()=>{

'use strict'
const $=id=>document.getElementById(id)
const iconPaths={
  play:'<path d="M7 4.7 19 12 7 19.3Z" fill="currentColor"/>',pause:'<path stroke-width="4.7" d="M8 5v14M16 5v14"/>',
  next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',prev:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  repeat:'<path d="m4 8 3-3h12m-2-2 3 2-3 3M20 10v4M20 16l-3 3H5m2 2-3-2 3-3M4 14v-4"/>',
  replay:'<path d="M4 11a8 8 0 1 1 2 6M4 5v6h6"/>',
  text:'<path d="M3 5h18M3 10h14M3 15h18M3 20h10"/>',
  ear:'<path d="M4 10a8 8 0 0 1 16 0c0 5-4 5-5 9-1 4-8 4-8-1M9 14c4 1 4-3 1-4-1-1 0-4 2-4s4 2 4 4"/>',
  sound:'<path d="M3 9v6h4l5 4V5L7 9zM16 9q3 3 0 6M19 6q6 6 0 12"/>',
  snow:'<path d="M12 2v20M3.34 7l17.32 10M20.66 7 3.34 17M9 4l3 3 3-3M9 20l3-3 3 3M4 11l4-1-1-4m10 12-1-4 4-1M4 13l4 1-1 4M17 6l-1 4 4 1"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.4 2.6q-1.4.7-1.4 2.2M12 17h.01"/>',
  mic:'<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6"/>',
  headphones:'<path d="M3 13v-2a9 9 0 0 1 18 0v2M3 12h4v8H5q-2 0-2-2zM21 12h-4v8h2q2 0 2-2z"/>',
  close:'<path d="m6 6 12 12m0-12L6 18"/>',stop:'<rect x="5" y="5" width="14" height="14" rx="1.5" fill="currentColor"/>',
  time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  speed:'<path d="M3 18a10 10 0 1 1 18 0H3zM12 14l5-5"/><circle cx="12" cy="14" r="1"/>',
  tick:'<path d="m5 12 4 4L19 6"/>',done:'<circle cx="12" cy="12" r="10"/><path d="m7 12 3 3 7-7"/>',
  wave:'<path d="M2 10v4m4-8v12M10 2v20M14 8v8m4-11v14m4-9v4"/>',
  eye:'<path d="M2 12Q12-4 22 12 12 28 2 12z"/><circle cx="12" cy="12" r="3"/>',
  bulb:'<path d="M9 18c0-3-4-4-4-9a7 7 0 1 1 14 0c0 5-4 6-4 9zM10 22h4"/>'
}
const ic=k=>'<svg aria-hidden="true" class="ic" viewBox="0 0 24 24">'+iconPaths[k]+'</svg>'

const rows=[{"a":1.22,"b":5.92,"en":"Today, we are launching a campaign called HeForShe.","vi":"Hôm nay, chúng tôi phát động một chiến dịch mang tên HeForShe."},{"a":6.92,"b":9.92,"en":"I am reaching out to you because we need your help.","vi":"Tôi muốn ngỏ lời với quý vị vì chúng tôi cần sự giúp đỡ của quý vị."},{"a":11.38,"b":14.48,"en":"We want to end gender inequality.","vi":"Chúng tôi muốn chấm dứt tình trạng bất bình đẳng giới."},{"a":14.71,"b":19.11,"en":"And to do this, we need everyone involved.","vi":"Và để làm được điều đó, chúng tôi cần tất cả mọi người cùng tham gia."},{"a":20.32,"b":23.55,"en":"This is the first campaign of its kind at the UN.","vi":"Đây là chiến dịch đầu tiên thuộc loại này tại Liên Hợp Quốc."},{"a":23.7,"b":28.33,"en":"We want to try and galvanise as many men and boys as possible","vi":"Chúng tôi muốn vận động càng nhiều nam giới và trẻ em trai càng tốt"},{"a":28.33,"b":30.45,"en":"to be advocates for change.","vi":"để họ cùng lên tiếng thúc đẩy sự thay đổi."},{"a":30.83,"b":33.16,"en":"And we don't just want to talk about it.","vi":"Và chúng tôi muốn làm nhiều hơn là chỉ nói về điều đó."},{"a":33.43,"b":36.22,"en":"We want to try and make sure that it's tangible.","vi":"Chúng tôi muốn nỗ lực để sự thay đổi thực sự diễn ra."},{"a":38.12,"b":42.77,"en":"I was appointed as Goodwill Ambassador for UN Women six months ago.","vi":"Sáu tháng trước, tôi được bổ nhiệm làm Đại sứ thiện chí của UN Women."},{"a":43.41,"b":46.04,"en":"And the more I've spoken about feminism,","vi":"Càng nói nhiều về nữ quyền,"},{"a":46.27,"b":48.27,"en":"the more I have realised","vi":"tôi càng nhận ra"},{"a":48.36,"b":50.69,"en":"that fighting for women's rights","vi":"rằng việc đấu tranh cho quyền của phụ nữ"},{"a":50.88,"b":55.16,"en":"has too often become synonymous with man-hating.","vi":"rất hay bị đánh đồng với việc ghét đàn ông."},{"a":56.89,"b":61.1,"en":"If there is one thing I know for certain,","vi":"Nếu có một điều tôi biết chắc,"},{"a":61.71,"b":65.02,"en":"it is that this has to stop.","vi":"thì đó là chuyện này phải chấm dứt."},{"a":66.32,"b":72.27,"en":"For the record, feminism, by definition, is the belief","vi":"Tôi xin nói rõ, theo định nghĩa, nữ quyền là niềm tin"},{"a":72.29,"b":76.91,"en":"that men and women should have equal rights and opportunities.","vi":"rằng nam giới và phụ nữ phải được hưởng quyền lợi và cơ hội như nhau."},{"a":77.38,"b":84.61,"en":"It is the theory of the political, economic and social equality of the sexes.","vi":"Đó là học thuyết về bình đẳng giới trong chính trị, kinh tế và xã hội."},{"a":86.76,"b":90.52,"en":"I started questioning gender-based assumptions a long time ago.","vi":"Từ rất lâu rồi, tôi đã bắt đầu đặt câu hỏi về những định kiến giới."},{"a":91.08,"b":96.55,"en":"When I was eight, I was confused being called bossy","vi":"Lúc tám tuổi, tôi không hiểu vì sao mình bị gọi là hay sai khiến người khác"},{"a":96.63,"b":101.16,"en":"because I wanted to direct the plays that we would put on for our parents,","vi":"chỉ vì tôi muốn đạo diễn những vở kịch mà chúng tôi sẽ diễn cho bố mẹ xem,"},{"a":101.68,"b":103.32,"en":"but the boys were not.","vi":"trong khi các bạn nam lại không bị gọi như thế."},{"a":104.45,"b":109.54,"en":"When at fourteen, I started to be sexualised by certain elements of the media.","vi":"Năm mười bốn tuổi, tôi bắt đầu bị một bộ phận truyền thông nhìn nhận dưới góc độ tình dục."},{"a":110.36,"b":115.66,"en":"When at fifteen, my girlfriends started dropping out of their beloved sports teams","vi":"Năm mười lăm tuổi, tôi thấy các bạn nữ lần lượt rời những đội thể thao mình yêu thích"},{"a":115.76,"b":118.24,"en":"because they didn't want to appear muscly.","vi":"vì họ không muốn trông quá cơ bắp."},{"a":119.18,"b":125.03,"en":"When at eighteen, my male friends were unable to express their feelings.","vi":"Năm mười tám tuổi, tôi nhận ra các bạn nam của mình không thể bày tỏ cảm xúc."},{"a":126.37,"b":129.79,"en":"I decided that I was a feminist.","vi":"Tôi xác định mình là người ủng hộ nữ quyền."},{"a":130.26,"b":132.96,"en":"And this seemed uncomplicated to me.","vi":"Với tôi, điều ấy thật đơn giản."},{"a":133.32,"b":136.64,"en":"But my recent research has shown me","vi":"Thế nhưng, những tìm hiểu gần đây cho tôi thấy"},{"a":136.86,"b":140.15,"en":"that feminism has become an unpopular word.","vi":"“nữ quyền” đã trở thành một từ không được nhiều người ưa thích."},{"a":142.35,"b":148.1,"en":"Women are choosing not to identify as feminist.","vi":"Nhiều phụ nữ quyết định không tự nhận mình là người ủng hộ nữ quyền."},{"a":150.13,"b":154.39,"en":"Apparently, I am among the ranks of women","vi":"Có vẻ như tôi thuộc nhóm những phụ nữ"},{"a":154.39,"b":157.82,"en":"whose expressions are seen as too strong,","vi":"mà cách bày tỏ quan điểm bị cho là quá mạnh mẽ,"},{"a":158.74,"b":165.03,"en":"too aggressive, isolating and anti-men.","vi":"quá gay gắt, khiến người khác xa cách và chống lại nam giới."},{"a":166.15,"b":168.13,"en":"Unattractive, even.","vi":"Thậm chí còn bị coi là kém hấp dẫn."},{"a":169.93,"b":175.25,"en":"Why has the word become such an uncomfortable one?","vi":"Vì sao từ ấy lại khiến mọi người khó chịu đến vậy?"},{"a":177.35,"b":179.03,"en":"I am from Britain.","vi":"Tôi đến từ Anh."},{"a":179.81,"b":184.8,"en":"And I think it is right that I am paid the same as my male counterparts.","vi":"Và tôi cho rằng việc tôi được trả lương ngang với các đồng nghiệp nam là điều chính đáng."},{"a":185.81,"b":191.45,"en":"I think it is right that I should be able to make decisions about my own body.","vi":"Tôi cho rằng tôi có quyền tự quyết định những việc liên quan đến cơ thể mình."},{"a":192.68,"b":193.67,"en":"I think…","vi":"Tôi nghĩ…","skip":true},{"a":202.67,"b":207.55,"en":"I think it is right that women be involved on my behalf","vi":"Tôi cho rằng việc có phụ nữ đại diện cho mình tham gia"},{"a":207.55,"b":211.57,"en":"in the policies and the decisions that will affect my life.","vi":"xây dựng chính sách và đưa ra những quyết định ảnh hưởng đến đời mình là điều chính đáng."},{"a":212.49,"b":216.06,"en":"I think it is right that socially,","vi":"Tôi cho rằng trong xã hội,"},{"a":216.15,"b":219.32,"en":"I am afforded the same respect as men.","vi":"tôi xứng đáng được tôn trọng như nam giới."},{"a":221.22,"b":224.45,"en":"But sadly, I can say","vi":"Nhưng thật đáng buồn, tôi có thể nói"},{"a":224.53,"b":228.34,"en":"that there is no one country in the world","vi":"rằng trên thế giới chưa có lấy một quốc gia"},{"a":228.36,"b":232.73,"en":"where all women can expect to receive these rights.","vi":"mà ở đó mọi phụ nữ đều có thể tin rằng mình sẽ được hưởng những quyền này."},{"a":233.59,"b":237.21,"en":"No country in the world can yet say","vi":"Chưa một quốc gia nào trên thế giới có thể khẳng định"},{"a":237.21,"b":240.17,"en":"that they have achieved gender equality.","vi":"rằng mình đã đạt được bình đẳng giới."},{"a":241.54,"b":245.59,"en":"These rights I consider to be human rights.","vi":"Với tôi, đó là những quyền cơ bản của con người."},{"a":246.11,"b":248.25,"en":"But I am one of the lucky ones.","vi":"Nhưng tôi là một trong những người may mắn."},{"a":249.04,"b":252.06,"en":"My life is a sheer privilege","vi":"Tôi thực sự may mắn trong cuộc sống này"},{"a":252.25,"b":257.1,"en":"because my parents didn't love me less because I was born a daughter.","vi":"vì bố mẹ không hề thương tôi ít đi chỉ vì tôi sinh ra là con gái."},{"a":257.72,"b":262.5,"en":"My school did not limit me because I was a girl.","vi":"Nhà trường không hạn chế cơ hội của tôi chỉ vì tôi là con gái."},{"a":263.43,"b":267.81,"en":"My mentors didn't assume that I would go less far","vi":"Những người dìu dắt tôi không cho rằng tôi sẽ khó tiến xa"},{"a":267.81,"b":270.79,"en":"because I might give birth to a child one day.","vi":"chỉ vì một ngày nào đó tôi có thể sẽ sinh con."},{"a":272.19,"b":276.06,"en":"These influencers were the gender equality ambassadors","vi":"Những người có ảnh hưởng đến tôi ấy chính là những đại sứ bình đẳng giới"},{"a":276.06,"b":278.57,"en":"that made me who I am today.","vi":"đã giúp tôi trở thành con người tôi hôm nay."},{"a":279.31,"b":281.01,"en":"They may not know it,","vi":"Có lẽ chính họ cũng không biết,"},{"a":281.11,"b":285.68,"en":"but they are the inadvertent feminists who are changing the world today.","vi":"nhưng họ đang đấu tranh cho nữ quyền và thay đổi thế giới mà không hề hay biết."},{"a":286.51,"b":288.36,"en":"We need more of those.","vi":"Chúng ta cần thêm nhiều người như thế."},{"a":288.79,"b":291.09,"en":"And if you still hate the word,","vi":"Và nếu quý vị vẫn ghét từ ấy,"},{"a":291.69,"b":295.65,"en":"it is not the word that is important.","vi":"thì bản thân từ ấy đâu phải điều quan trọng."},{"a":296.18,"b":300.24,"en":"It's the idea and the ambition behind it.","vi":"Điều quan trọng là tư tưởng và khát vọng đằng sau nó."},{"a":300.73,"b":305.75,"en":"Because not all women have received the same rights that I have.","vi":"Bởi không phải phụ nữ nào cũng được hưởng những quyền như tôi."},{"a":306.16,"b":311.73,"en":"In fact, statistically, very few have been.","vi":"Thực tế, các số liệu cho thấy rất ít phụ nữ được như vậy."},{"a":313.36,"b":319.67,"en":"In 1997, Hillary Clinton made a famous speech in Beijing about women's rights.","vi":"Năm 1997, bà Hillary Clinton đã có một bài phát biểu nổi tiếng về quyền phụ nữ tại Bắc Kinh."},{"a":320.38,"b":326.3,"en":"Sadly, many of the things that she wanted to change are still true today.","vi":"Đáng buồn là đến nay, nhiều điều bà muốn thay đổi vẫn còn tồn tại."},{"a":327.56,"b":330.04,"en":"But what stood out for me the most","vi":"Nhưng điều khiến tôi chú ý nhất"},{"a":330.33,"b":336.38,"en":"was that less than thirty percent of the audience were male.","vi":"là nam giới chỉ chiếm chưa đến ba mươi phần trăm số người nghe."},{"a":337.85,"b":340.69,"en":"How can we effect change in the world","vi":"Làm sao chúng ta có thể thay đổi thế giới"},{"a":340.69,"b":343.68,"en":"when only half of it is invited","vi":"khi chỉ một nửa dân số được mời"},{"a":343.68,"b":347.43,"en":"or feel welcome to participate in the conversation?","vi":"hoặc cảm thấy mình được chào đón khi tham gia cuộc đối thoại này?"},{"a":348.89,"b":354.18,"en":"Men, I would like to take this opportunity","vi":"Thưa các anh, tôi muốn nhân dịp này"},{"a":354.22,"b":358.26,"en":"to extend your formal invitation.","vi":"chính thức gửi lời mời tới các anh."},{"a":369.99,"b":374.23,"en":"Gender equality is your issue too.","vi":"Bình đẳng giới cũng là vấn đề của các anh."},{"a":375.56,"b":380.54,"en":"Because to date, I've seen my father's role as a parent","vi":"Bởi cho đến nay, tôi vẫn thấy vai trò làm cha của bố tôi"},{"a":380.54,"b":383.56,"en":"being valued less by society,","vi":"bị xã hội xem nhẹ,"},{"a":383.58,"b":388.13,"en":"despite my needing his presence as a child as much as my mother's.","vi":"dù hồi nhỏ, tôi cần bố ở bên chẳng kém gì cần mẹ."},{"a":388.52,"b":392.22,"en":"I've seen young men suffering from mental illness,","vi":"Tôi đã chứng kiến những chàng trai mắc bệnh tâm lý"},{"a":392.22,"b":394.2,"en":"unable to ask for help,","vi":"mà không dám nhờ ai giúp đỡ"},{"a":394.21,"b":400.61,"en":"for fear it would make them less of a men — or less of a man.","vi":"vì sợ làm thế sẽ khiến mình kém nam tính đi.","alt":"for fear it would make them less of a man"},{"a":401.57,"b":407.23,"en":"In fact, in the UK, suicide is the biggest killer of men","vi":"Trên thực tế, ở Anh, tự tử là nguyên nhân tử vong hàng đầu ở nam giới"},{"a":407.23,"b":409.28,"en":"between twenty to forty-nine,","vi":"trong độ tuổi từ hai mươi đến bốn mươi chín,"},{"a":409.31,"b":414.71,"en":"eclipsing road accidents, cancer and coronary heart disease.","vi":"vượt xa tai nạn giao thông, ung thư và bệnh mạch vành."},{"a":416.21,"b":419.67,"en":"I've seen men made fragile and insecure","vi":"Tôi đã thấy những người đàn ông trở nên dễ tổn thương và thiếu tự tin"},{"a":419.67,"b":424.96,"en":"by a distorted sense of what constitutes male success.","vi":"vì quan niệm méo mó về thước đo thành công của đàn ông."},{"a":425.98,"b":430.54,"en":"Men don't have the benefits of equality either.","vi":"Nam giới cũng chưa được hưởng những lợi ích của bình đẳng giới."},{"a":431.78,"b":436.12,"en":"We don't often talk about men being imprisoned by gender stereotypes,","vi":"Chúng ta ít khi nói về việc đàn ông bị gò bó bởi những khuôn mẫu giới,"},{"a":436.31,"b":439.42,"en":"but I can see that they are,","vi":"nhưng tôi thấy rõ họ đang bị trói buộc,"},{"a":439.9,"b":442.09,"en":"and that when they are free,","vi":"và một khi họ được giải phóng,"},{"a":442.17,"b":446.38,"en":"things will change for women as a natural consequence.","vi":"cuộc sống của phụ nữ cũng sẽ tự nhiên thay đổi theo."},{"a":447.74,"b":452.28,"en":"If men don't have to be aggressive in order to be accepted,","vi":"Nếu đàn ông không cần tỏ ra hung hăng để được chấp nhận,"},{"a":452.45,"b":455.97,"en":"women won't feel compelled to be submissive.","vi":"phụ nữ sẽ không còn cảm thấy mình buộc phải phục tùng."},{"a":456.51,"b":458.94,"en":"If men don't have to control,","vi":"Nếu đàn ông không cần phải kiểm soát người khác,"},{"a":459.09,"b":461.72,"en":"women won't have to be controlled.","vi":"phụ nữ sẽ không phải chịu sự kiểm soát."},{"a":462.61,"b":466.34,"en":"Both men and women should feel free to be sensitive.","vi":"Cả nam và nữ đều nên được tự do thể hiện sự nhạy cảm của mình."},{"a":466.51,"b":470.68,"en":"Both men and women should feel free to be strong.","vi":"Cả nam và nữ đều nên được tự do thể hiện sự mạnh mẽ của mình."},{"a":471.24,"b":475.1,"en":"It is time that we all perceive gender on a spectrum","vi":"Đã đến lúc tất cả chúng ta nhìn nhận giới như một dải liên tục"},{"a":475.17,"b":479.16,"en":"instead of two sets of opposing ideals.","vi":"thay vì chia con người thành hai nhóm với những chuẩn mực đối lập."},{"a":480.28,"b":481.1,"en":"If…","vi":"Nếu như…","skip":true},{"a":487.17,"b":490.91,"en":"If we stop defining each other by what we are not,","vi":"Nếu chúng ta thôi nhìn nhận nhau qua những gì mỗi người còn thiếu,"},{"a":491.03,"b":494.4,"en":"and start defining ourselves by who we are,","vi":"và bắt đầu nhìn nhận bản thân đúng với con người thật của mình,"},{"a":494.5,"b":496.54,"en":"we can all be freer.","vi":"tất cả chúng ta đều có thể sống tự do hơn."},{"a":497.29,"b":500.6,"en":"And this is what HeForShe is about.","vi":"Và đó chính là điều HeForShe hướng tới."},{"a":501.65,"b":503.79,"en":"It's about freedom.","vi":"Đó là sự tự do."},{"a":504.71,"b":507.41,"en":"I want men to take up this mantle,","vi":"Tôi mong nam giới đứng ra gánh vác trách nhiệm này,"},{"a":507.43,"b":511.85,"en":"so that their daughters, sisters and mothers can be free from prejudice,","vi":"để con gái, chị em gái và mẹ của họ thoát khỏi những định kiến,"},{"a":511.96,"b":517.76,"en":"but also so that their sons have permission to be vulnerable and human too,","vi":"và cũng để con trai họ được phép yếu lòng, được sống thật với cảm xúc của mình,"},{"a":518.03,"b":521.18,"en":"reclaim those parts of themselves they abandoned,","vi":"tìm lại những phần con người mình mà các em từng phải từ bỏ,"},{"a":521.2,"b":527.23,"en":"and in doing so, be a more true and complete version of themselves.","vi":"qua đó sống đúng với chính mình hơn, trọn vẹn hơn."},{"a":528.62,"b":532.56,"en":"You might be thinking, who is this Harry Potter girl?","vi":"Có lẽ quý vị đang nghĩ, cô gái đóng Harry Potter này là ai vậy?"},{"a":532.72,"b":536.06,"en":"And what is she doing speaking at the UN?","vi":"Và sao cô ấy lại đứng phát biểu ở Liên Hợp Quốc?"},{"a":536.07,"b":537.92,"en":"And it's a really good question.","vi":"Đó quả là một câu hỏi hay."},{"a":537.93,"b":540.87,"en":"I've been asking myself the same thing.","vi":"Chính tôi cũng vẫn tự hỏi như vậy."},{"a":541.67,"b":545.81,"en":"All I know is that I care about this problem,","vi":"Tôi chỉ biết là mình quan tâm đến vấn đề này"},{"a":545.81,"b":547.96,"en":"and I want to make it better.","vi":"và muốn góp phần cải thiện tình hình."},{"a":548.34,"b":552.56,"en":"And having seen what I've seen, and given the chance,","vi":"Sau những gì đã tận mắt chứng kiến, giờ đây khi có cơ hội,"},{"a":552.83,"b":557.44,"en":"I feel it is my responsibility to say something.","vi":"tôi thấy mình có trách nhiệm phải lên tiếng."},{"a":558.92,"b":561.28,"en":"Statesman Edmund Burke said,","vi":"Chính khách Edmund Burke từng nói,"},{"a":561.64,"b":565.8,"en":"“All that is needed for the forces of evil to triumph","vi":"“Để cái ác chiến thắng,"},{"a":565.8,"b":570.08,"en":"is for good men and women to do nothing.”","vi":"chỉ cần những người tốt khoanh tay đứng nhìn.”"},{"a":571.99,"b":575.18,"en":"In my nervousness for this speech,","vi":"Khi lo lắng về bài phát biểu này,"},{"a":575.44,"b":577.87,"en":"and in my moments of doubt,","vi":"và cả những lúc tôi thấy hoài nghi,"},{"a":578.58,"b":581.19,"en":"I've told myself firmly,","vi":"tôi đã dứt khoát tự nhủ,"},{"a":581.83,"b":584.64,"en":"If not me, who?","vi":"Nếu không phải tôi thì là ai?"},{"a":585.45,"b":588.47,"en":"If not now, when?","vi":"Nếu không phải bây giờ thì là khi nào?"},{"a":589.52,"b":594.47,"en":"If you have similar doubts when opportunities are presented to you,","vi":"Nếu khi cơ hội đến, quý vị cũng có những băn khoăn như thế,"},{"a":595.02,"b":598.06,"en":"I hope that those words will be helpful.","vi":"tôi hy vọng những lời ấy sẽ giúp ích cho quý vị."},{"a":599.4,"b":606.09,"en":"Because the reality is that if we do nothing,","vi":"Bởi trên thực tế, nếu chúng ta cứ đứng yên,"},{"a":606.41,"b":609.39,"en":"it will take seventy-five years,","vi":"thì phải mất 75 năm nữa,"},{"a":609.43,"b":612.25,"en":"or for me to be nearly a hundred,","vi":"tức là đến lúc tôi gần 100 tuổi,"},{"a":612.46,"b":619.33,"en":"before women can expect to be paid the same as men for the same work.","vi":"phụ nữ mới có thể mong được trả lương ngang với nam giới cho cùng một công việc."},{"a":620.23,"b":626.83,"en":"Fifteen point five million girls will be married in the next sixteen years as children.","vi":"Trong 16 năm tới, 15,5 triệu bé gái sẽ phải kết hôn khi vẫn còn là trẻ em."},{"a":627.51,"b":632.64,"en":"And at current rates, it won't be until two thousand and eighty-six","vi":"Và với tốc độ hiện nay, phải đến năm 2086"},{"a":632.86,"b":637.97,"en":"before all rural African girls can have a secondary education.","vi":"tất cả các bé gái ở vùng nông thôn châu Phi mới được học lên bậc trung học."},{"a":640.52,"b":643.85,"en":"If you believe in equality,","vi":"Nếu quý vị tin vào bình đẳng,"},{"a":644.06,"b":648.76,"en":"you might be one of those inadvertent feminists that I spoke of earlier.","vi":"có lẽ quý vị cũng đang ủng hộ nữ quyền mà không hay biết, như tôi đã nói lúc nãy."},{"a":649.06,"b":652.2,"en":"And for this, I applaud you.","vi":"Vì điều đó, tôi xin hoan nghênh quý vị."},{"a":652.94,"b":656.67,"en":"We are struggling for a uniting word,","vi":"Chúng ta vẫn đang loay hoay tìm một từ có thể gắn kết mọi người,"},{"a":656.74,"b":661.39,"en":"but the good news is that we have a uniting movement.","vi":"nhưng tin vui là chúng ta đã có một phong trào làm được điều đó."},{"a":662.17,"b":664.45,"en":"It is called HeForShe.","vi":"Phong trào ấy mang tên HeForShe."},{"a":665.93,"b":669.34,"en":"I am inviting you to step forward,","vi":"Tôi xin mời quý vị bước lên,"},{"a":669.76,"b":673.94,"en":"to be seen, and to ask yourself,","vi":"để mọi người thấy quý vị đã có mặt, và hãy tự hỏi,"},{"a":674.87,"b":677.43,"en":"If not me, who?","vi":"Nếu không phải tôi thì là ai?"},{"a":678.09,"b":681.25,"en":"If not now, when?","vi":"Nếu không phải bây giờ thì là khi nào?"},{"a":682.31,"b":684.12,"en":"Thank you very, very much.","vi":"Xin chân thành cảm ơn quý vị rất nhiều."}]
function speech(id,title,lines){
 return {id,title,from:0,to:lines.at(-1).b,first:0,lines,list:lines.filter(r=>!r.skip)}
}
let c=speech('heforshe','HeForShe',rows)
const {parts,partFor}=window.BWShadow
let part=parts[0]
const heard=()=>prog.played>=part.to
const localTurn=()=>prog.passed-part.first+1
const partName=()=>part===c?'Cả bài':'Đoạn '+(part.index+1)
const marks=parts.map(()=>{const mark=document.createElement('i');$('marks').append(mark);return mark})
function updateParts(){
 const all=prog.passed===c.list.length
 $('partNumber').textContent=all?'Đã xong '+parts.length+' đoạn':partName()+' / '+parts.length
 $('totalPass').textContent='Đã đạt '+prog.passed+' / '+c.list.length+' câu'
 for(const p of parts)marks[p.index].className=p.until<=prog.passed?'complete':p===part?'current':''
}
const vid=$('v'), fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
let prog={}, seq=0, state='initial', lesson=false, frame=0, timer=0, lastCaption=null, viet=true
let stream=null,context=null,work=null,source=null,recordId=0,mediaReady=false
let storage,mediaURL
const dir='/shadow-assets/v1/'
function save(urgent=false){storage.write(prog,urgent)}
function showLesson(video){
 if(video.rows)c=speech(video.id,video.title,video.rows)
 if(c.id!==video.id||c.to!==video.end||c.list.length!==video.total)throw Error('Video and captions differ')
 c.sourceURL=video.sourceURL
 c.sizes=video.sizes
 document.title=video.title+' · Video Shadowing | Bandwing IELTS'
 $('lessonNumber').textContent='Bài '+String(video.number).padStart(2,'0')
 if(video.id!=='heforshe'){
  const heading=$('lessonTitle'),accent=document.createElement('em'),split=video.title.lastIndexOf(' ')+1
  accent.textContent=video.title.slice(split)
  heading.replaceChildren(video.title.slice(0,split),accent)
  vid.poster=video.still
 }
 $('lessonAuthor').textContent=video.author
 $('lessonSource').textContent=video.source
 const seconds=Math.round(video.end)
 $('lessonDuration').textContent=Math.floor(seconds/60)+' phút'+(seconds%60?' '+seconds%60+' giây':'')
 $('lessonHeading').style.visibility='visible'
 $('partNumber').textContent='Đoạn 1 / '+parts.length
 $('totalPass').textContent='Đã đạt 0 / '+video.total+' câu'
 $('sectionCount').textContent=parts.length+' đoạn'
 $('playerAlt').href=video.sourceURL
}
async function openFile(){
 const ctx=await window.BWShadow.open(suspend,'shadowing',showLesson)
 if(!ctx)return
 storage=ctx
 $('guide').hidden=$('snowbtn').hidden=document.querySelector('.divider').hidden=false
 resize()
 await openVideo()
}
let videoBusy=false
async function openVideo(){
 if(videoBusy)return
 videoBusy=true
 const id=seq, controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),90000)
 let received=0
 $('play').disabled=$('seek').disabled=$('cover').disabled=$('reset').disabled=true
 $('controls').textContent='Đang mở bài phát biểu…'
 $('playhint').textContent='Đang tải video…'
 $('cover').hidden=false
 try{
   const byteCount=c.sizes.reduce((sum,n)=>sum+n,0)
   const chunks=await Promise.all(c.sizes.map(async (size,i)=>{
     const res=await fetch(dir+c.id+'-part-'+i+'.bin',{signal:controller.signal})
     if(!res.ok)throw Error('video')
     const part=await res.blob()
     if(part.size!==size)throw Error('video incomplete')
     received+=part.size
     $('playhint').textContent='Đang tải video · '+Math.round(received/byteCount*100)+'%'
     return part
   }))
   if(id!==seq)return
   if(mediaURL)URL.revokeObjectURL(mediaURL)
   mediaURL=URL.createObjectURL(new Blob(chunks,{type:'video/mp4'}))
   mediaReady=false
   openSpeech()
 }catch{
   if(id===seq)tryAgain()
 }finally{clearTimeout(timeout);controller.abort()}
}
function tryAgain(){
 mediaReady=false;videoBusy=false;stop();lesson=false;state='intro'
 $('stage').hidden=true;$('practice').hidden=true;$('setup').hidden=true
 $('cover').disabled=$('play').disabled=false; $('seek').disabled=true
 $('playhint').textContent='Thử mở lại'
 $('cover').hidden=false
 $('playerAlt').href=c.sourceURL;$('playerAlt').textContent='Video gốc'
 caption('Chưa phát được video.','Em có thể mở video gốc bằng liên kết bên dưới.')
 actions(['reload','Thử mở lại','replay',()=>openVideo()])
 hint('headphones','Mở trang trong Chrome hoặc Safari, rồi thử lại.')
}
// Normalize compounds and alternate spellings used by the bundled English model.
const dict={"that's":"that is","there's":"there is","i'll":"i will","we'll":"we will","they'll":"they will","isn't":"is not","aren't":"are not","wasn't":"was not","wouldn't":"would not","couldn't":"could not","shouldn't":"should not","would've":"would have","could've":"could have","should've":"should have","gonna":"going to","gotta":"got to","kinda":"kind of","outpaddled":"out paddled","outran":"out ran","outswam":"out swam","wanna":"want to","you'll":"you will","can't":"can not","cannot":"can not","toward":"towards","travelling":"traveling","slews":"sloughs","i'm":"i am","we're":"we are","you're":"you are","they're":"they are","we've":"we have","i've":"i have","don't":"do not","won't":"will not","didn't":"did not","it's":"it is","she's":"she is","let's":"let us","heforshe":"he for she","cohost":"co host","uk":"u k","un":"u n","galvanize":"galvanise","realized":"realised","sexualized":"sexualised","1997":"nineteen ninety seven","8":"eight","14":"fourteen","15":"fifteen","18":"eighteen","20":"twenty","30":"thirty","49":"forty nine","75":"seventy five","100":"one hundred","2086":"two thousand and eighty six"}
function words(text){
 return text.toLowerCase().replaceAll('’',"'").replace(/15\.5\b/g,'fifteen point five').replace(/%/g,' percent').replace(/\bshe's been\b/g,'she has been').replace(/\bits kind\b|\bit's kind\b/g,'its kind').replace(/[^a-z0-9']+/g,' ').trim().split(/\s+/).filter(Boolean).flatMap(w=>{w=w.replace(/^'+|'+$/g,'');return (Object.hasOwn(dict,w)?dict[w]:w).split(' ')}).filter(Boolean)
}
// The local model transcribes homophones as different spellings. Only use
// these pairs when the whole utterance still has the expected order and length.
const sounds=new Map()
for(const group of ['to too two','for four','their there','right write','no know','one won','our hour','seen scene','by buy','hear here','role roll','male mail','effect affect','whether weather','be bee','peace piece','passed past',"women's womens","father's fathers","mother's mothers",'air heir','board bored','break brake','fair fare','heard herd','main mane','mind mined','pair pear','raise rays','real reel','sight site','son sun','wait weight','which witch','wore war','you ewe','where wear','way weigh','new knew','made maid','great grate','would wood','through threw','so sew','or oar','some sum','see sea','eight ate','sail sale','night knight','whole hole','meet meat','fourth forth','allowed aloud','sent scent cent','higher hire','weak week','due dew']){
 const set=new Set(group.split(' '))
 for(const word of set)sounds.set(word,set)
}
function closeWord(want,got){
 if(sounds.get(want)?.has(got))return true
 if(want==='called')return ['call','cold','cooled'].includes(got)
 if(want.length>4&&want.endsWith('ing')&&got===want.slice(0,-1))return true
 if(want==='our'&&got==='are')return true
 if(want==='are'&&got==='our')return true
 // A weak final /t/ or /d/ may disappear in connected speech.
 if(want.length<5||!want.endsWith('ed'))return false
 return got===want.slice(0,-1)||got===want.slice(0,-2)||got===want.slice(0,-3)&&want.at(-3)===want.at(-4)
}
function nearbyPhrases(lines,index,isolated=false){
 const start=Math.max(0,Math.min(index-3,lines.length-7))
 const nearby=lines.slice(start,start+7).flatMap(r=>[r.en,r.alt].filter(Boolean))
 if(isolated){
  // No expected word order for a missing token or a single-word retry.
  const vocab=nearby.flatMap(words)
  if(vocab.includes('muscly'))vocab.push('muscle lee')
  if(vocab.includes('malala'))vocab.push('ma la la')
  return [...new Set([...vocab,'call','time','change','one','no','yes','not','work','go','[unk]'])]
 }
 const phrases=nearby.flatMap(text=>[
  words(text).join(' '),text.toLowerCase().replaceAll('’',"'").replace(/[^a-z0-9']+/g,' ').trim()
 ])
 // The bundled model has no 'muscly' entry. Its two sounds are in the vocabulary.
 return [...new Set([...phrases.map(s=>s.replace(/\bmuscly\b/g,'muscle lee').replace(/\bmalala\b/g,'ma la la')),'[unk]'])]
}
function comparable(w,g){return w===g||closeWord(w,g)}
function compareText(r,heard){
 const h=words(heard.replace(/\bmuscle lee\b/gi,'muscly').replace(/\bma la la\b/gi,'malala')).filter(w=>!['um','uh','erm','umm','uhh','er','hmm'].includes(w))
 let best
 for(const s of [r.en,r.alt].filter(Boolean)){
  const ref=words(s),n=ref.length
  // Drop extra copies only after matching the expected number in this run.
  // Preserve real repetitions such as “very, very much”.
  const spoken=[]
  let cursor=0
  for(const w of h){
   if(cursor<n&&comparable(ref[cursor],w)){spoken.push(w);cursor++;continue}
   if(cursor&&spoken.at(-1)===w&&comparable(ref[cursor-1],w))continue
   spoken.push(w)
  }
  const m=spoken.length
  const dp=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>i+j))
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)dp[i][j]=comparable(ref[i-1],spoken[j-1])?dp[i-1][j-1]:1+Math.min(dp[i-1][j-1],dp[i-1][j],dp[i][j-1])
  const diff=[],wrong=new Set()
  let i=n,j=m
  while(i||j){
   if(i&&j&&comparable(ref[i-1],spoken[j-1])){i--;j--;diff.unshift([spoken[j],true]);continue}
   if(i&&j&&dp[i][j]===dp[i-1][j-1]+1){wrong.add(--i);diff.unshift([spoken[--j],false])}
   else if(i&&dp[i][j]===dp[i-1][j]+1){wrong.add(--i);diff.unshift(['▢',false])}
   else diff.unshift([spoken[--j],false])
  }
  const changes=dp[n][m]
  const result={match:n>0&&!changes,changes,diff,wrong,n,ref}
  if(!best||result.changes<best.changes||result.match&&!best.match)best=result
 }
 return best
}
function actions(...arr){
 const node=$('controls');node.replaceChildren()
 for(const [id,label,icon,onClick,cls='primary'] of arr){
  const b=document.createElement('button');b.id=id;b.className=cls;b.innerHTML=(icon?ic(icon):'')+label;b.onclick=onClick;node.append(b)
 }
}
function hint(icon,t){$('hint').innerHTML=ic(icon)+'<span>'+t+'</span>'}
function message(t=''){$('status').hidden=!t;$('status').textContent=t}
function row(){return c.list[prog.passed]}
// Listening has its own EN/VI preference. During practice the learner
// needs both lines, even on a direct retry without playing the sample.
function captionMode(){
 const bilingual=lesson||viet,cc=$('cc')
 cc.disabled=lesson;cc.textContent=bilingual?'EN / VI':'EN'
 cc.setAttribute('aria-pressed',String(bilingual))
 cc.title=lesson?'Luôn hiện song ngữ khi luyện từng câu':'Bật hoặc tắt bản dịch tiếng Việt khi nghe lại cả bài'
 $('vietnamese').hidden=!bilingual||!$('vietnamese').textContent
}
function caption(en='',vi=''){
 $('english').textContent=en;$('vietnamese').textContent=vi
 $('captions').hidden=lesson&&!en
 captionMode()
}
function practiceCaption(){
 const r=row()
 caption(r.en,r.vi)
}
function overlay(icon,title='',description=''){
 $('stage').hidden=!icon;$('pulse').innerHTML=icon?ic(icon):'';$('stageTitle').textContent=title;$('stageText').textContent=description
 $('levels').hidden=state!=='rec';$('pulse').classList.toggle('live',state==='rec')
}
function controls(){
 const full=!lesson, playing=state==='listen'||state==='sample', canPlay=full||['sample','paused','miss','idle','ready'].includes(state)
 $('stage').style.cursor=state==='paused'?'pointer':''
 const label=playing?'Tạm dừng':full?'Phát video':'Nghe lại câu mẫu'
 $('play').innerHTML='<i>'+ic(playing?'pause':'play')+'</i>'
 $('play').disabled=!canPlay;$('play').setAttribute('aria-label',label);$('play').title=label
 $('cover').hidden=playing||!canPlay||!$('stage').hidden
 $('playhint').textContent=full?(heard()?'Nghe lại':prog.played>part.from+.1?'Tiếp tục':'Bấm để nghe'):'Nghe lại câu'
 $('cover').setAttribute('aria-label',label)
 $('seek').disabled=!full;$('rate').disabled=!canPlay
 $('onair').hidden=!$('stage').hidden;$('onair').innerHTML=ic(full?'headphones':'sound')+' '+(full?partName():'Câu '+localTurn())
 $('setup').hidden=lesson;$('practice').hidden=!lesson
 updateParts()
 if(lesson){
  const done=state==='done'
  $('count').textContent=done?'Hoàn thành':'Câu '+localTurn()+' / '+part.size
  $('npass').textContent=done?c.list.length+' câu đã đạt':(prog.passed-part.first)+' câu đã đạt'
  $('progress').style.width=(done?100:100*(prog.passed-part.first)/part.size)+'%'
 }
 $('reset').disabled=state==='ask'
}
function bar(at){
 if(!lesson){
  const p=heard()?100:Math.min(99,Math.floor(100*Math.max(0,prog.played-part.from)/(part.to-part.from)))
  if($('percent').textContent!==p+'%'){$('percent').textContent=p+'%';$('watched').style.width=p+'%'}
 }
 const start=lesson?row()?.a??0:part.from,end=lesson?row()?.b??0:part.to,d=Math.max(0,end-start)
 $('seek').max=d||1;$('seek').value=Math.max(0,at-start)
 $('clock').textContent=fmt(at>=end-.03?Math.round(d):Math.min(Math.max(0,at-start),d))+' / '+fmt(Math.round(d))
}
function setPractice(t,d){
 $('title').textContent=t;$('description').textContent=d;$('reply').replaceChildren()
}
function prompt(icon,t){const p=document.createElement('p');p.className='prompt';p.innerHTML=ic(icon)+'<span>'+t+'</span>';$('reply').append(p)}
let liveMic=null,repairIndex=-1
// Align in reading order, preferring the first occurrence of a repeated word.
// A skipped word must not move the highlights for the rest of the line.
function liveMatches(ref,heard){
 const n=ref.length,m=heard.length,ok=new Set()
 const same=(i,j)=>comparable(ref[i],heard[j])
 const dp=Array.from({length:n+1},()=>new Uint16Array(m+1))
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)
  dp[i][j]=same(i,j)?1+dp[i+1][j+1]:Math.max(dp[i+1][j],dp[i][j+1])
 for(let i=0,j=0;i<n&&j<m;){
  if(same(i,j)){ok.add(i++);j++}
  else if(dp[i][j+1]>=dp[i+1][j])j++
  else i++
 }
 return ok
}
function liveCaption(r,focus){
 const line=$('english'),ref=words(r.en),parts=[]
 const index=ref[repairIndex]===focus?repairIndex:ref.indexOf(focus)
 let start=0,last=null
 line.replaceChildren()
 for(const piece of r.en.split(/(\s+)/)){
  if(!piece.trim()){line.append(piece);continue}
  const span=document.createElement('span')
  span.textContent=piece
  const end=start+words(piece).length
  parts.push({span,start,end});line.append(span);start=end
 }
 function paint(text){
  if(last===text)return
  last=text
  const heard=words(text.replace(/\bmuscle lee\b/gi,'muscly').replace(/\bma la la\b/gi,'malala'))
  const ok=focus?new Set(ref.keys()):liveMatches(ref,heard)
  if(focus&&!heard.some(w=>w===focus||closeWord(focus,w)))ok.delete(index)
  for(const {span,start,end} of parts){
   let matched=end>start
   for(let i=start;i<end;i++)if(!ok.has(i))matched=false
   span.classList.toggle('heard',matched)
  }
 }
 paint('')
 return paint
}
function cancelCapture(){
 liveMic?.stop();liveMic=null
 recordId++
 if(work){work.onaudioprocess=null;work.disconnect();work=null}
 if(source){source.disconnect();source=null}
 if(stream)for(const t of stream.getTracks())t.enabled=false
}
function release(){
 cancelCapture()
 if(stream){for(const t of stream.getTracks())t.stop();stream=null}
 if(context){context.close().catch(()=>{});context=null}
}
function stop(discard=true){
 seq++;cancelAnimationFrame(frame);clearTimeout(timer);vid.pause();vid.onended=null
 if(discard)release();else cancelCapture()
 message()
}
let voicePromise,voiceReady=false,voiceStatus='Đang chuẩn bị nhận diện…'
const files=[["voice-0.bin", 7700000], ["voice-1.bin", 7700000], ["voice-2.bin", 7700000], ["voice-3.bin", 7700000], ["voice-4.bin", 7700000], ["voice-5.bin", 2705403]]
const chunks=new Array(files.length)
function voiceNotice(text){
 if(text===voiceStatus)return
 voiceStatus=text
 if(state==='loadingVoice')$('stageText').textContent=text
 else if(state==='rec'||state==='sample')message(text)
}
// Only immutable public voice model files go into this cache. Never save PCM.
const voiceCacheName='bandwing-shadowing-voice-v1'
async function voiceCache(){
 try{return await globalThis.caches?.open(voiceCacheName)}catch{return null}
}
async function downloadVoice(){
 const cache=await voiceCache()
 if(cache){
  voiceNotice('Đang mở bộ nhận diện trên máy…')
  await Promise.all(files.map(async([name,size],i)=>{
   if(chunks[i])return
   try{
    const saved=await cache.match(dir+name)
    if(!saved)return
    const blob=await saved.blob()
    if(blob.size===size)chunks[i]=blob
    else await cache.delete(dir+name)
   }catch{}
  }))
 }
 if(files.every((_,i)=>chunks[i]))return

 const loaded=files.map((_,i)=>chunks[i]?.size||0),total=files.reduce((n,f)=>n+f[1],0)
 function update(){
  const pct=Math.floor(loaded.reduce((a,b)=>a+b,0)*100/total)
  voiceNotice('Đang tải bộ nhận diện · '+pct+'%')
 }
 update()
 let next=0,failed=false
 async function reader(){
  while(!failed&&next<files.length){
   const i=next++,[name,size]=files[i]
   if(chunks[i])continue
   for(let attempt=0;attempt<3;attempt++){
    const abort=new AbortController()
    let timeout
    const reset=()=>{clearTimeout(timeout);timeout=setTimeout(()=>abort.abort(),15000)}
    try{
     reset()
     const resp=await fetch(dir+name,{signal:abort.signal,cache:attempt?'reload':'default'})
     if(!resp.ok)throw Error('network')
     const input=resp.body?.getReader?.()
     let blob
     if(input){
      const pieces=[]
      loaded[i]=0
      for(;;){
       const {value,done}=await input.read()
       if(done)break
       reset();loaded[i]+=value.byteLength
       if(loaded[i]>size)throw Error('size')
       pieces.push(value);update()
      }
      blob=new Blob(pieces)
     }else blob=await resp.blob()
     if(blob.size!==size)throw Error('incomplete')
     chunks[i]=blob;loaded[i]=size;update()
     clearTimeout(timeout)
     if(cache)try{await cache.put(dir+name,new Response(blob))}catch{}
     break
    }catch{
     abort.abort();loaded[i]=0
     if(attempt===2){failed=true;break}
     voiceNotice('Đang tải lại phần '+(i+1)+' / '+files.length+'…')
    }finally{clearTimeout(timeout)}
   }
  }
 }
 await Promise.all([reader(),reader()])
 if(failed)throw Error('voice download')
}
function voiceLoader(){
 if(voicePromise)return voicePromise
 voicePromise=(async()=>{
  if(!window.BWASR)await new Promise((yes,no)=>{
   const script=document.createElement('script')
   const fail=()=>{clearTimeout(timeout);script.remove();no(new Error('engine'))}
   const timeout=setTimeout(fail,15000)
   script.onload=()=>{clearTimeout(timeout);yes()};script.onerror=fail
   script.src=dir+'engine.js?v=f7a2b1d5fcd1';document.head.appendChild(script)
  })
  await downloadVoice()
  voiceNotice('Đang khởi động nhận diện…')
  try{await BWASR.ready(chunks.slice())}
  catch(err){
   // A damaged archive can still have the expected length.
   if(String(err?.message).includes('Không đọc được mô hình')){
    chunks.fill(null)
    const cache=await voiceCache()
    if(cache)await Promise.allSettled(files.map(([name])=>cache.delete(dir+name)))
   }
   throw err
  }
  chunks.fill(null)
 })().catch(e=>{voicePromise=null;voiceNotice('Tải bị ngắt. Máy sẽ thử lại khi đối chiếu.');throw e})
 return voicePromise
}
function warmVoice(){
 voiceLoader().then(()=>{
  voiceReady=true
  if(state==='rec'||state==='sample')message()
 },()=>{})
}
function overview(){
 overlay('')
 $('listenTitle').textContent='Nghe lại bài phát biểu'
 $('intro').textContent='Em đã hoàn thành cả '+parts.length+' đoạn.'
 $('heardLabel').textContent='Đã nghe cả bài'
 actions(['listen',state==='listen'?'Tạm dừng':'Nghe lại cả bài','headphones',toggle],['results','Xem kết quả','done',done,'outline'])
 hint('tick','Kết quả của em đã được giữ lại.')
 controls()
}
function focusPanel(){if(innerWidth<=780||$('partMeter').getBoundingClientRect().top<0)$('partMeter').scrollIntoView({block:'start'})}
function openSpeech(reset=false,review=false){
 stop();lesson=false
 const data=reset?storage.restart():storage.read()
 const finished=data.finished===true,passed=Number.isInteger(data.passed)?Math.min(Math.max(data.passed,0),c.list.length):0
 prog={finished,passed,played:finished?c.to:Math.min(Math.max(0,+data.played||0),c.to),tries:+data.tries||0}
 review=review&&!row()
 part=review?c:partFor(prog.passed)
 state='intro';lastCaption=null
 const at=row()?.a??0
 $('playerAlt').href=mediaURL;$('playerAlt').textContent='Mở riêng video'
 lesson=!review;bar(at)
 if(review){overview();showLine(at,true)}else if(row())practiceCaption()
 const id=seq
 const start=()=>{
   if(seq!==id)return
   clearTimeout(timer);videoBusy=false;mediaReady=true;vid.currentTime=at;message()
   $('cover').disabled=false
   if(!review&&!row())return done()
   if(!review)return resumePractice()
   overview()
 }
 if(mediaReady)return start()
 videoBusy=true
 $('playhint').textContent='Đang mở video…'
 $('play').disabled=$('seek').disabled=$('cover').disabled=$('reset').disabled=true
 $('controls').textContent='Đang mở video…'
 vid.onloadedmetadata=start
 vid.onerror=()=>{if(seq===id)tryAgain()}
 timer=setTimeout(()=>{if(seq===id&&!mediaReady)tryAgain()},22000)
 vid.src=mediaURL;vid.load()
}
function resumePractice(){
 lesson=true;state='paused';practiceCaption();bar(row().a)
 const label=prog.passed||prog.tries?'Luyện tiếp câu '+localTurn():'Bắt đầu câu 1'
 overlay('mic',label,'Mic chưa bật')
 setPractice(part.title,'Nghe câu mẫu rồi nói theo khi thấy “Mời em nói”.')
 actions(['resume',label,'mic',()=>prepare(false)])
 controls();hint('mic','Máy tự mở mic sau mỗi câu mẫu.')
}
function nextPart(){
 part=partFor(prog.passed)
 if(document.hidden)return pauseLesson()
 sample()
}
function showLine(t,preview=false){
 const line=c.lines.find(r=>r.a>=part.from&&r.a<part.to&&t>=r.a&&t<r.b)
 if(preview&&t<=part.from+.02){const first=c.list[part.first];caption(first.en,first.vi);lastCaption=null;return}
 if(lastCaption===line&&!preview)return
 lastCaption=line
 if(line)caption(line.en,line.vi)
 else if(c.id==='heforshe'&&((t>193&&t<202.67)||(t>358&&t<370)||(t>481&&t<487.17)))caption('[Applause]','[Tiếng vỗ tay]')
 else caption()
}
function endOverview(){
 if(lesson||state!=='listen')return
 vid.pause();cancelAnimationFrame(frame);vid.onended=null
 prog.played=Math.max(prog.played,part.to);prog.finished=prog.played===c.to;save(true);bar(part.to)
 done()
}
function primeContext(){
 if(!window.AudioContext)return
 if(!context||context.state==='closed'){try{context=new AudioContext({sampleRate:16000})}catch{context=new AudioContext()}}
 if(context.state==='suspended')context.resume().catch(()=>{})
}
function runVideo(isSample){
 const id=seq
 let hasEnded=false
 const end=isSample?row().b:part.to,initial=isSample?row().a:part.from
 vid.playbackRate=+$('rate').value
 const ended=()=>{
  if(id!==seq||hasEnded)return
  hasEnded=true
  if(isSample){
   vid.pause();cancelAnimationFrame(frame);vid.onended=null;bar(end)
   // Save only the actual sample endpoint, never credit the entire section.
   if(end>prog.played){prog.played=end;prog.finished=end===c.to;save()}
   state='wait';overlay('mic','Chuẩn bị nói','Đợi tín hiệu mở mic')
   controls();timer=setTimeout(()=>{if(seq===id)connectMic()},275)
  }else endOverview()
 }
 const tick=()=>{
  if(seq!==id)return
  const t=vid.currentTime
  if(!vid.seeking&&t>=end-.012&&t>=initial){ended();return}
  if(!isSample&&!vid.seeking){
   if(t>=prog.played&&t<end){
    const changed=Math.floor(t)>Math.floor(prog.played)
    prog.played=t;if(changed)save()
   }
   showLine(t)
  }
  bar(t);frame=requestAnimationFrame(tick)
 }
 vid.onended=ended
 vid.play().then(()=>{if(id===seq&&!hasEnded)frame=requestAnimationFrame(tick)}).catch(()=>{
  if(id!==seq)return
  if(lesson)return pauseLesson('Trình duyệt đã chặn phát tự động. Bấm nghe lại để phát câu mẫu.')
  else{stop();state='intro';overview()}
  message('Trình duyệt chưa phát được video. Bấm phát lại hoặc mở riêng video.')
 })
}
function toggle(advance=false){
 if(!mediaReady){if(!videoBusy)openVideo();else message('Đang chuẩn bị video…');return}
 if(lesson){
  if(state==='sample')pauseLesson()
  else if(['idle','paused','miss','ready'].includes(state))prepare(false)
  return
 }
 if(state==='listen'){
  if(!vid.seeking&&!heard()){
   prog.played=Math.max(prog.played,Math.min(part.to,vid.currentTime))
   prog.finished=prog.played===c.to
  }
  stop();save(true);state='intro';bar(vid.currentTime);overview();return
 }
 stop(advance!==true);state='listen';lastCaption=null
 if(vid.currentTime>=part.to||vid.currentTime<part.from-.02)vid.currentTime=part.from
 try{primeContext()}catch{}
 overview();runVideo(false)
}
function pauseLesson(msg){
 stop();state='paused';lesson=true;practiceCaption();bar(row().a);overlay('pause','Đã tạm dừng','Mic đã tắt')
 setPractice('Tiếp tục luyện',msg||'Khi sẵn sàng, em nghe lại câu này rồi nói theo.')
 actions(['resume','Nghe lại và luyện tiếp','replay',()=>prepare(false)])
 controls();hint('mic','Câu đã đạt vẫn được giữ.')
}
function back(){if(row())return;openSpeech(false,true);focusPanel();if(mediaReady)toggle()}
function denied(text){
 pauseLesson(text)
 $('title').textContent='Chưa thể thu âm'
 overlay('mic','Mic chưa sẵn sàng','Câu này chưa được tính.')
}
async function prepare(voiceOnly,fromPlayback=false,focus=''){
 if(!row()||prog.passed>=part.until||state==='ask')return
 stop(!fromPlayback);lesson=true;state='ask';practiceCaption();bar(row().a)
 // Play in the click handler, before slow downloads or a permission prompt.
 try{primeContext()}catch{}
 warmVoice()
 if(!voiceOnly){focusPanel();sample();return}
 return connectMic(focus)
}
async function connectMic(focus=''){
 const id=seq
 if(document.hidden)return pauseLesson()
 if(stream&&context?.state==='running')return capture(focus)
 state='ask'
 actions(['pause','Tạm dừng','pause',()=>pauseLesson(),'outline']);controls()
 if(!navigator.mediaDevices?.getUserMedia||!window.AudioContext)return denied('Trình duyệt chưa hỗ trợ mic. Hãy mở bài bằng Chrome hoặc Safari.')
 try{
  primeContext()
  overlay('mic','Cho phép dùng mic','Trình duyệt có thể hỏi quyền truy cập')
  setPractice('Kết nối mic','Chọn cho phép khi trình duyệt hỏi. Mic chỉ thu sau khi câu mẫu kết thúc.')
  const input=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}})
  if(id!==seq||document.hidden){if(id===seq)pauseLesson();input.getTracks().forEach(t=>t.stop());return}
  stream=input
  for(const t of input.getTracks()){t.enabled=false;t.onended=()=>{if(stream===input)denied('Mic vừa bị ngắt. Em kiểm tra thiết bị rồi thử lại nhé.')}}
  overlay('wave','Sẵn sàng','Mic chưa thu âm')
  if(context.state!=='running'){
   await Promise.race([context.resume().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,2200))])
  }
  if(id!==seq)return
  if(document.hidden)return pauseLesson()
  if(context.state!=='running')return pauseLesson('Trình duyệt đã tạm dừng âm thanh. Bấm luyện tiếp để nghe câu mẫu.')
  capture(focus)
 }catch(e){
  if(id!==seq)return
  const noMic=e.name==='NotAllowedError'||e.name==='SecurityError'
  denied(noMic?'Bật quyền mic trong trình duyệt rồi bấm luyện tiếp. Máy sẽ giữ nguyên câu này.':e.name==='NotFoundError'?'Không tìm thấy mic. Kiểm tra kết nối của thiết bị.':'Hãy đóng bớt tab, kiểm tra mic và mở lại trang bằng Chrome trên máy tính.')
 }
}
function sample(){
 stop(false);state='sample';lastCaption=null;overlay('')
 const r=row();caption(r.en,r.vi);bar(r.a)
 setPractice('Nghe câu mẫu','Đọc theo phụ đề trong lúc nghe. Đợi giọng mẫu dừng rồi mới nói.')
 prompt('eye','Phụ đề Anh–Việt vẫn hiện khi em nói.')
 prompt('mic','Mic tự mở. Nói lại từ đầu đến cuối câu, theo đúng thứ tự.')
 actions(['pause','Tạm dừng','pause',()=>pauseLesson(),'outline'])
 hint('headphones','Máy sẽ tự phát câu kế tiếp khi nhận đủ từ.')
 if(!voiceReady)message(voiceStatus)
 controls();if(innerWidth<=780&&$('partMeter').getBoundingClientRect().top< -20)focusPanel();vid.currentTime=r.a;runVideo(true)
}
function capture(focus=''){
 if(!stream||!context||context.state!=='running')return denied('Chưa nhận được âm thanh. Em thử kết nối lại mic nhé.')
 cancelCapture();state='rec';const take=recordId
 practiceCaption()
 if(focus)setPractice('Nói lại “'+focus+'”','Em chỉ cần đọc từ này. Các từ còn lại đã khớp.')
 else setPractice('Đến lượt em','Đọc trọn câu tiếng Anh. Máy sẽ tự dừng khi em ngừng nói.')
 overlay('mic','Mời em nói',focus?'Chỉ đọc “'+focus+'”':'Đang nghe…');$('levels').firstChild.style.width='0%'
 prompt('wave','Từ máy nghe được sẽ chuyển xanh. Từ còn trắng là từ máy chưa nhận ra.')
 actions(['finish','Em đã nói xong','stop',()=>finish()],['repeat','Nghe lại mẫu','replay',sample,'outline'],['pause','Tạm dừng','pause',()=>pauseLesson(),'secondary'])
 hint('mic','Máy chỉ kiểm tra từ nhận diện được, không chấm điểm phát âm.')
 controls()
 // On a small screen the retry button can sit below both subtitles.
 const panel=$('captions'),rect=panel.getBoundingClientRect()
 if(rect.top<0||rect.bottom>window.innerHeight)panel.scrollIntoView({block:'nearest'})
 const rate=context.sampleRate,r=row(),blocks=[]
 let total=0,heard=0,loud=0,done=false
 const paint=liveCaption(r,focus)
 // If the model finishes during speech, feed the buffered prefix once.
 const attach=()=>{
  if(take!==recordId||done||state!=='rec')return
  try{
   liveMic=BWASR.listen?.(rate,nearbyPhrases(c.list,prog.passed,true),text=>{
    if(!done&&take===recordId&&state==='rec')paint(text)
   })
   for(const block of blocks)liveMic?.push(block)
  }catch{liveMic=null}
 }
 if(voiceReady)attach()
 else{message(voiceStatus);voicePromise?.then(attach,()=>{})}
 const max=Math.max(11,(r.b-r.a)*2.6+3),gap=focus?1.25:(c.id==='heforshe'&&r.a>348.5&&r.a<351)?2.85:Math.max(r.gap||0,2.15)
 const finish=()=>{
  if(done||recordId!==take)return
  done=true;clearTimeout(timer);cancelCapture()
  if(heard<(focus ? .08 : .15)){noSpeech(focus);return}
  let data=new Float32Array(total),at=0
  for(const a of blocks){data.set(a,at);at+=a.length}
  if(rate!==16000)data=retime(data,rate/16000)
  const samples=new Float32Array(data.length+4000)
  samples.set(data,2400)
  evaluateVoice(samples,focus)
 }
 try{
  source=context.createMediaStreamSource(stream)
  work=context.createScriptProcessor(2048,1,1)
  work.onaudioprocess=e=>{
   if(done||take!==recordId)return
   const x=e.inputBuffer.getChannelData(0)
   let energy=0
   for(let k=0;k<x.length;k++)energy+=x[k]*x[k]
   const rms=Math.sqrt(energy/x.length)
   blocks.push(x.slice());total+=x.length
   liveMic?.push(blocks.at(-1))
   const secs=total/rate
   $('levels').firstChild.style.width=Math.min(100,rms*620)+'%'
   $('pulse').style.setProperty('--size',Math.min(17,5+rms*82)+'px')
   if(rms>.007){
    loud=secs;heard+=x.length/rate
    if(!focus)$('stageText').textContent='Đang thu giọng của em'
   }
   if((heard>=(focus ? .08 : .20)&&secs-loud>gap)||secs>max||(!heard&&secs>8.5))finish()
  }
  stream.getTracks().forEach(t=>t.enabled=true)
  source.connect(work);work.connect(context.destination)
  timer=setTimeout(finish,(max+1)*1000)
 }catch{denied('Mic chưa thu được âm thanh. Em kiểm tra lại quyền truy cập nhé.')}
}
function retime(x,s){return Float32Array.from({length:Math.floor(x.length/s)},(_,i)=>x[Math.floor(i*s)])}
function attempt(focus=''){
 const options=[]
 if(focus)options.push(['repair','Nói lại “'+focus+'”','mic',()=>prepare(true,false,focus)])
 options.push(['retry',focus?'Nói lại cả câu':'Nói lại','mic',()=>prepare(true),focus?'outline':'primary'],
  ['repeat','Nghe lại rồi nói','replay',()=>prepare(false),'outline'])
 actions(...options)
 hint('mic','Máy có thể nghe nhầm. Em có thể giảm tốc độ mẫu và thử lại.')
 controls()
}
function noSpeech(focus=''){
 release();message();state='miss';practiceCaption();overlay('mic','Chưa nghe rõ','Mic đã tắt')
 setPractice('Thử lại','Máy chưa nhận được lời nói rõ ràng. Hãy kiểm tra mic và nói gần hơn một chút.');attempt(focus)
}
function misses(result,focus){
 release();message();state='miss';practiceCaption()
 const missing=[...result.wrong].sort((a,b)=>a-b).map(i=>result.ref[i])
 // Only a single substitution or omission in an otherwise complete turn
 // offers a repair. The capability lives in this retry button, never in storage.
 const word=focus||(result.changes===1&&missing.length===1&&result.n>=3?missing[0]:'')
 if(word){
  if(!focus)repairIndex=[...result.wrong][0]
  liveCaption(row(),word)
  overlay('replay','Thử lại “'+word+'”','Các từ khác đã khớp')
  setPractice('Còn một từ','Em có thể đọc riêng từ “'+word+'” hoặc nói lại cả câu.')
 }else{
  overlay('replay','Thử lại câu này','Chưa chuyển sang câu tiếp theo')
  setPractice('Máy nghe khác mẫu','Chỗ gạch dưới là từ máy nghe khác hoặc nghe thừa. Ô trống là từ máy chưa nghe được.')
 }
 const p=document.createElement('p');p.className='answer';p.lang='en'
 $('reply').innerHTML='<h4>Máy nghe được</h4>'
 for(const [str,ok] of result.diff){
  const t=document.createElement('span');t.textContent=str==='unk'?'▢':str;t.className=ok?'ok':'bad';p.append(t,' ')
 }
 $('reply').append(p)
 if(!word&&missing.length&&missing.length<=4){const b=document.createElement('p');b.textContent='Nghe kỹ lại “'+missing.join(' · ')+'”.';b.style.marginTop='12px';$('reply').append(b)}
 attempt(word)
}
async function evaluateVoice(samples,focus=''){
 const id=seq,r=row(),target=focus?{en:focus}:r
 message()
 if(!voiceReady){
  state='loadingVoice'
  overlay('wave','Đã thu xong',voiceStatus)
  setPractice('Đang chuẩn bị đối chiếu','Mic đã tắt. Em không cần đọc lại. Câu vừa thu chỉ nằm trong bộ nhớ của trang này.')
  actions(['pause','Tạm dừng','pause',()=>pauseLesson(),'outline']);controls()
  try{await voiceLoader();voiceReady=true}
  catch{
   if(id!==seq)return
   state='voiceRetry'
   overlay('wave','Chưa tải xong bộ nhận diện','Mic đã tắt')
   setPractice('Thử kết nối lại','Bấm thử lại để kiểm tra câu vừa thu. Đừng tải lại trang.')
   actions(['checkAgain','Thử lại câu vừa thu','replay',()=>evaluateVoice(samples,focus)],['pause','Tạm dừng','pause',()=>pauseLesson(),'outline'])
   controls();return
  }
  if(id!==seq)return
 }
 state='checking';setPractice('Đang đối chiếu',focus?'Máy đang nghe lại từ “'+focus+'”.':'Máy kiểm tra các từ và thứ tự trong câu.')
 overlay('wave','Đang nhận diện','Mic đã tắt')
 actions(['pause','Tạm dừng','pause',()=>pauseLesson(),'outline']);controls()
 hint('wave','Âm thanh chỉ được xử lý trên máy của em.')
 try{
  const txt=await BWASR.transcribe(samples)
  if(id!==seq)return
  let res=compareText(target,txt)
  // Keep open recognition first. Re-decode this same take at normal speed with
  // nearby lines and an unknown token, without stitching partial results together.
  if(!res.match&&(focus||txt.trim()&&res.changes<=Math.max(2,Math.ceil(res.n*.5)))){
   $('stageText').textContent='Đang nghe lại theo ngữ cảnh'
   const omitted=res.diff.some(([token])=>token==='▢')
   const other=await BWASR.transcribe(samples,16000,nearbyPhrases(c.list,prog.passed,!!focus||omitted))
   if(id!==seq)return
   const alt=compareText(target,other)
   if(alt.match||(alt.changes<res.changes&&other.trim()&&!other.includes('[unk]')))res=alt
  }
  if(!txt.trim()&&!res.match)return noSpeech(focus)
  prog.tries++
  if(!res.match){save(true);misses(res,focus);return}
  liveCaption(r,'')(r.en)
  prog.passed++;save(true);state='pass'
  if(!row())return done()
  if(prog.passed===part.until)return nextPart()
  overlay('done','Đã đạt','Chuẩn bị nghe câu tiếp theo')
  setPractice('Đã xong câu này',focus?'Máy đã nhận được từ “'+focus+'”.':'Máy đã nhận được câu của em.')
  actions(['pause','Tạm dừng','pause',()=>pauseLesson(),'outline'])
  updateParts();$('progress').style.width=(100*(prog.passed-part.first)/part.size)+'%';$('npass').textContent=(prog.passed-part.first)+' câu đã đạt'
  timer=setTimeout(()=>{if(seq===id)sample()},1150)
 }catch{if(seq===id)pauseLesson('Bộ nhận diện chưa xử lý được lượt này. Em thử lại nhé.')}
}
function done(){
 stop();lesson=true;state='done';part=parts.at(-1);caption();bar(0)
 overlay('done','Hoàn thành!','Đã khớp '+prog.passed+' / '+c.list.length+' câu')
 controls()
 setPractice('Em đã hoàn thành bài luyện',c.title+' · '+prog.tries+' lượt nói được nhận diện.')
 prompt('tick','Em đã luyện xong tất cả các câu trong bài phát biểu.')
 prompt('headphones','Thử nghe lại cả bài một lần và chú ý cách người nói ngắt nhịp.')
 actions(['again','Luyện lại từ đầu','repeat',()=>{if(storage.canRestart()){openSpeech(true);focusPanel()}}],['exit','Nghe lại bài phát biểu','headphones',back,'outline'])
 hint('wave','Kết quả chỉ phản ánh từ máy nhận diện được.')
}
$('play').onclick=$('cover').onclick=toggle
$('stage').onclick=()=>{if(state==='paused')toggle()}
$('cc').onclick=()=>{if(!lesson){viet=!viet;captionMode()}}
$('rate').onchange=()=>vid.playbackRate=+$('rate').value
$('seek').oninput=()=>{
 if(lesson)return
 const requested=+$('seek').value
 const limit=Math.max(0,Math.min(part.to,prog.played)-part.from)
 const at=part.from+Math.min(requested,limit)
 if(requested>limit+.1&&!heard())message('Hãy nghe theo thứ tự. Em có thể tua lại phần đã nghe.')
 else message()
 vid.currentTime=at;bar(at);showLine(at,true)
}
$('guide').innerHTML=ic('help')+'<span class="label">Cách luyện</span>'
$('guide').onclick=()=>{
 if(lesson&&state==='ask')pauseLesson()
 if(lesson&&state!=='done'&&state!=='miss'&&state!=='paused')pauseLesson()
 if(state==='listen')toggle()
 $('help').showModal()
}
$('reset').onclick=()=>{
 if(!mediaReady||!storage.canRestart())return
 if(lesson&&state!=='done'&&state!=='miss'&&state!=='paused')pauseLesson()
 if(state==='listen')toggle()
 if((!prog.passed&&!prog.finished&&prog.played<.1)||confirm('Bắt đầu lượt luyện mới từ đầu? Kết quả lượt trước của học sinh vẫn được giữ.'))openSpeech(true)
}
$('close').onclick=()=>$('help').close()
document.querySelectorAll('[data-ic]').forEach(n=>n.innerHTML=ic(n.dataset.ic))
document.addEventListener('keydown',e=>{
 if(!storage||$('lesson').hidden||!mediaReady||e.repeat||document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,select,button,a'))return
 if(e.code==='Space'){e.preventDefault();if(state==='rec')$('finish').click();else toggle()}
})
function suspend(){
 if(lesson&&state==='ask')return pauseLesson()

 if(lesson&&!['done','paused','miss','ask'].includes(state))pauseLesson('Đã tắt mic khi em rời trang. Hãy nghe lại để tiếp tục.')
 if(!lesson&&state==='listen')toggle()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
window.addEventListener('pagehide',suspend)
$('menu-toggle').addEventListener('click',suspend)
vid.addEventListener('error',()=>{if(mediaReady)tryAgain()})

caption('Đang mở video…')
window.addEventListener('DOMContentLoaded',()=>openFile().catch(()=>window.BWShadow.error()),{once:true})

const canvas=$('snow'),ctx=canvas.getContext('2d')
let falling=!matchMedia('(prefers-reduced-motion: reduce)').matches, request,last=0,flakes=[]
function resize(){
 const w=canvas.width=canvas.clientWidth,h=canvas.height=canvas.clientHeight
 flakes=Array.from({length:Math.floor(w*h/4700)},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.5+.5,s:Math.random()*13+8}))
}
function draw(t){
 const dt=Math.min(.08,(t-last)/1000);last=t
 ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#fff9'
 for(const f of flakes){f.y=(f.y+dt*f.s)%canvas.height;ctx.beginPath();ctx.arc(f.x+Math.sin(t/1400+f.x)*4,f.y,f.r,0,Math.PI*2);ctx.fill()}
 if(falling)request=requestAnimationFrame(draw)
}
function snow(){
 cancelAnimationFrame(request);$('snowbtn').innerHTML=ic('snow');$('snowbtn').setAttribute('aria-pressed',String(falling));$('snowbtn').classList.toggle('toggled',falling)
 if(falling)request=requestAnimationFrame(draw);else ctx.clearRect(0,0,canvas.width,canvas.height)
}
window.addEventListener('resize',resize)
$('snowbtn').onclick=()=>{falling=!falling;snow()}
resize();snow()

})();
