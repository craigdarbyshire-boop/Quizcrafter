/* what they shout */
const SAY={
 go:["Right, my go. Hold my flask.","Stand back, I've done a course.","Eyes front, bellies in.","Is this thing loaded?","Watch and learn, love.","I left the oven on for this.","Nobody mention the hat.","For king, country and custard!","I'm only here for the sandwiches.","Which end does it come out of?"],
 hit:["Ooh, that's going to leave a gravy stain.","My good trousers!","I felt that in my packed lunch.","Do you mind? I'm on my break!","That's a formal complaint, that is.","Right in the biscuits!","I'll be writing to the council!","Ow! And I'd just sat down."],
 got:["Have that with your chips!","Special delivery!","Get in! Kettle on!","That's how we do it in Yorkshire.","Mind how you go!","Did I do that? I did, didn't I?","And that's before breakfast."],
 miss:["The sun was in my eyes.","I was aiming for the shed.","Practice shot. That was a practice shot.","Wind got it. Definitely the wind.","Well, that's embarrassing.","Nobody saw that."],
 out:["Tell the cat I love her...","Not in front of the neighbours!","I regret nothing! Except this.","Who's having my pudding?"],
 kill:["One less for the buffet!","Mind the gap!","Off you pop!","That's them back home for tea."],
 swim:["I can't swim, I had a big lunch!","It's freezing! It's lovely once you're in!","My boots! My lovely boots!"],
 crate:["Ooh, presents!","Finders keepers!","It's like Christmas!"],
 tea:["Ahh. That hits the spot.","Two sugars. You're an angel."],
 van:["Mind that child!","Who wants a ninety-nine?","Beep beep! Coming through!"],
 smash:["That wasn't listed, was it?","I know a builder.","There goes the deposit."],
 win:["Medals and a sit down, please!","Bagsy the big trophy!","Same time next week?"]};
const VOICE=[[1.25,1.02],[1.55,.98],[.55,1],[1.35,1.05],[.7,1.05],[.85,1.08],[1.05,1.1],[1.9,1.15]];
/* the campaign */
const RANKS=['Tea Boy','Private','Lance Corporal','Corporal','Sergeant','Captain','Major','General','General Nuisance'];
const MIS=[
 {n:'Trouble at the allotment',map:0,foe:[[0,0,2,.8]],t:"The gnomes next door have pinched the prize marrow. Two of them, four of you. Go and have a quiet word. Then a loud one.",give:{3:1}},
 {n:'Donkey ride',map:2,foe:[[4,0,3,.9]],t:"Pirates are charging five pounds for a deckchair. We can't have that. Clear the beach before the ice cream van sells out.",give:{5:1}},
 {n:'Knit one, purl one',map:3,foe:[[1,1,3,1]],t:"The grannies have dug in at Frosty Bottom with a year's supply of knitting. Watch your footing. It's slippery and so are they.",give:{6:1}},
 {n:'Mud, glorious mud',map:1,foe:[[5,1,4,.9]],t:"The builders said they'd be done by Tuesday. That was six years ago. Get them out of those trenches.",give:{12:1,14:1}},
 {n:'Let them eat cake',map:4,foe:[[6,1,2,1],[3,1,2,1]],t:"Chefs on one side, sheep on the other, and nobody's cut the cake yet. Two teams want you gone.",give:{11:1}},
 {n:'One small step for gran',map:5,foe:[[7,1,4,1]],t:"The moon's made of cheese and the aliens want it back. Hardly any gravity up there, so throw gently.",give:{9:1}},
 {n:'Three way argument',map:0,foe:[[2,1,3,1],[1,2,3,1]],t:"Vikings and grannies both reckon the village green is theirs. It's yours. Put it in writing, preferably with a piano.",give:{10:1}},
 {n:'The last custard cream',map:1,foe:[[0,2,4,1.25]],t:"It all comes down to this. The gnomes are back, and they're bigger, meaner and very well fed. Whoever's left standing gets the last biscuit in the tin.",give:{}}];
