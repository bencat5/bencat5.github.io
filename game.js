// =====================================================
//  Thread Collector 2
//  Part 1: colours and pictures
//  Part 2: the rules (no screen code, so the solver can reuse them)
//  Part 3: the solver (plays the game in the background)
//  Part 4: sound, drawing and playing
// =====================================================

// ---------- Part 1: colours and pictures ----------
const colors = {
  R: "#e63946", // red
  P: "#ffafcc", // pink
  Y: "#ffd60a", // yellow
  B: "#4895ef", // blue
  G: "#52b788", // green
  O: "#f77f00", // orange
  V: "#9d4edd", // purple
  W: "#f1faee"  // white
};

// One letter = one yarn pixel. Pictures can be any square size.
// To add your own: copy one, change the letters, and give it a name.
const pictures = [
  { name: "Heart", rows: [
    "BBBBBBBB",
    "BRRBBRRB",
    "RRPRRRRR",
    "RRPRRRRR",
    "BRRRRRRB",
    "BBRRRRBB",
    "BBBRRBBB",
    "BBBBBBBB"
  ]},
  { name: "Smiley", rows: [
    "BBYYYYBB",
    "BYYYYYYB",
    "YYVYYVYY",
    "YYVYYVYY",
    "YPYYYYPY",
    "YYRRRRYY",
    "BYYYYYYB",
    "BBYYYYBB"
  ]},
  { name: "Flower", rows: [
    "WWWPPWWW",
    "WWPYYPWW",
    "WPYYYYPW",
    "WWPYYPWW",
    "WWWPPWWW",
    "WWGGGGWW",
    "WGGWWGGW",
    "GGWWWWGG"
  ]},
  { name: "Mushroom", rows: [
    "BBBBBBBB",
    "BBRRRRBB",
    "BRRWWRRB",
    "RRWRRWRR",
    "RRRRRRRR",
    "BBWWWWBB",
    "BBWOOWBB",
    "BBWWWWBB"
  ]},
  { name: "Apple (10 x 10)", rows: [
    "BBBBBGGBBB",
    "BBBBGGBBBB",
    "BBRRGRRRBB",
    "BRPRRRRRRB",
    "BRRRRRRRRB",
    "BRRRRRRRRB",
    "BRRRRRRRRB",
    "BBRRRRRRBB",
    "BBBRRRRBBB",
    "BBBBBBBBBB"
  ]},
    { name: "Star", rows: [
    "BBBYYBBB",
    "BBBYYBBB",
    "YYYYYYYY",
    "BYYYYYYB",
    "BBYYYYBB",
    "BBYYYYBB",
    "BYYBBYYB",
    "BYBBBBYB"
  ]},
  { name: "Fish", rows: [
    "BBBBBBBB",
    "BBOOOBBO",
    "BOOOOOOO",
    "OOWBOOOO",
    "OOOOOOOO",
    "BOOOOOOO",
    "BBOOOBBO",
    "BBBBBBBB"
  ]},
  { name: "Tree", rows: [
    "BBBYYBBB",
    "BBBGGBBB",
    "BBGGGGBB",
    "BGGRGGGB",
    "BBGGGGBB",
    "BGGGGRGB",
    "GGGGGGGG",
    "BBBOOBBB"
  ]},
    { name: "Cat", rows: [
    "OBBBBBBO",
    "OOBBBBOO",
    "OOOOOOOO",
    "OOVOOVOO",
    "OOOPPOOO",
    "OWOOOOWO",
    "BOOOOOOB",
    "BBOOOOBB"
  ]},
  { name: "Duck", rows: [
    "BBBYYBBB",
    "BBYYYYBB",
    "BBYVYYBB",
    "BBYYOOOB",
    "BBYYYYBB",
    "BYYYYYYB",
    "YYYYYYYY",
    "BYYYYYYB"
  ]},
  { name: "Frog", rows: [
    "BGGBBGGB",
    "GWWGGWWG",
    "GWVGGVWG",
    "GGGGGGGG",
    "GGGGGGGG",
    "GRRRRRRG",
    "BGGGGGGB",
    "BGGBBGGB"
  ]},
  { name: "Pig", rows: [
    "PPBBBBPP",
    "PPPPPPPP",
    "PPVPPVPP",
    "PPPPPPPP",
    "PPPOOPPP",
    "PPORROPP",
    "BPPPPPPB",
    "BBPPPPBB"
  ]},
    { name: "Frog (20 x 20)", rows: [
    "BBBBBBBBBBBBBBBBBBBB",
    "BBBGGGGBBBBBBGGGGBBB",
    "BBGWWWWGGGGGGWWWWGBB",
    "BBGWWVVWGGGGWVVWWGBB",
    "BBGWWVVWGGGGWVVWWGBB",
    "BBGGWWWGGGGGGWWWGGBB",
    "BGGGGGGGGGGGGGGGGGGB",
    "GGGGGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGGGG",
    "GGPPGGGGGGGGGGGGPPGG",
    "GGPPGGGGGGGGGGGGPPGG",
    "GGGGGGGGGGGGGGGGGGGG",
    "GGRRRRRRRRRRRRRRRRGG",
    "GGGGRRRRRRRRRRRRGGGG",
    "GGGGGGGGGGGGGGGGGGGG",
    "BGGGGGGGGGGGGGGGGGGB",
    "BBGGGGGGGGGGGGGGGGBB",
    "BBGGGBBBBBBBBBBGGGBB",
    "BGGGGGBBBBBBBBGGGGGB",
    "BBBBBBBBBBBBBBBBBBBB"
  ]}
];

// Makes a smaller copy of a picture (nearest pixel)
function shrink(rows, n) {
  const out = [];
  for (let r = 0; r < n; r++) {
    let line = "";
    for (let c = 0; c < n; c++) {
      line += rows[Math.floor(r * rows.length / n)][Math.floor(c * rows.length / n)];
    }
    out.push(line);
  }
  return out;
}
const bigFrog = pictures.find(function (p) { return p.name === "Frog (20 x 20)"; }).rows;
pictures.push({ name: "Frog (12 x 12)", rows: shrink(bigFrog, 12) });
pictures.push({ name: "Frog (16 x 16)", rows: shrink(bigFrog, 16) });
pictures.push({ name: "Heart (6 x 6)", rows: ["BRBBRB","RPRRRR","RRRRRR","BRRRRB","BBRRBB","BBBBBB"] });
pictures.push({ name: "Star (6 x 6)", rows: ["BBYYBB","YYYYYY","BYYYYB","BYYYYB","BYBBYB","BBBBBB"] });
pictures.push({ name: "Apple (6 x 6)", rows: ["BBGGBB","BRRRRB","RRPRRR","RRRRRR","BRRRRB","BBBBBB"] });
pictures.push({ name: "Fish (6 x 6)", rows: ["BBBBBB","BOOOBO","OWOOOO","OOOOOO","BOOOBO","BBBBBB"] });
pictures.push({ name: "Mushroom (6 x 6)", rows: ["BRRRRB","RWRRWR","RRRRRR","BBWWBB","BBWWBB","BBWWBB"] });
pictures.push({ name: "Cat (6 x 6)", rows: ["OBBBBO","OOOOOO","OVOOVO","OOPPOO","BOOOOB","BBBBBB"] });
pictures.push({ name: "Tree (6 x 6)", rows: ["BBGGBB","BGGGGB","GGRGGG","BGGGGB","BBOOBB","BBOOBB"] });
pictures.push({ name: "Duck (6 x 6)", rows: ["BBYYBB","BYVYBB","BYYOOB","BYYYYB","YYYYYY","BYYYYB"] });
pictures.push({ name: "Flower (6 x 6)", rows: ["BBPPBB","BPYYPB","BPYYPB","BBPPBB","BBGGBB","BGGGGB"] });
// More 8 x 8 pictures
pictures.push({ name: "Bunny", rows: ["BWWBBWWB","BWPBBPWB","BWPBBPWB","BWWWWWWB","WWVWWVWW","WWWPPWWW","BWWWWWWB","BBWWWWBB"] });
pictures.push({ name: "Butterfly", rows: ["BVVBBVVB","VPVOOVPV","VVVOOVVV","BVVOOVVB","BPPOOPPB","PPPOOPPP","PYPOOPYP","BPPBBPPB"] });
pictures.push({ name: "Ladybug", rows: ["GGGVVGGG","GGVVVVGG","GRRVVRRG","RVRRRRVR","RRRRRRRR","RRVRRVRR","GRRRRRRG","GGRRRRGG"] });
pictures.push({ name: "Penguin", rows: ["BBVVVVBB","BVVVVVVB","BVWVVWVB","BVVOOVVB","VVWWWWVV","VVWWWWVV","BVWWWWVB","BOOBBOOB"] });
// 9 x 9 animals
pictures.push({ name: "Owl (9 x 9)", rows: ["BOBBBBBOB","BOOOOOOOB","OWWWOWWWO","OWVWOWVWO","OWWWYWWWO","OOOOYOOOO","BOOWWWOOB","BOOWWWOOB","BBYYBYYBB"] });
pictures.push({ name: "Bear (9 x 9)", rows: ["BOOBBBOOB","OPOOOOOPO","OOOOOOOOO","OOVOOOVOO","OOOOOOOOO","OOOWWWOOO","OOWWVWWOO","BOOWWWOOB","BBOOOOOBB"] });
pictures.push({ name: "Fox (9 x 9)", rows: ["OBBBBBBBO","OOBBBBBOO","OOOOOOOOO","OOOOOOOOO","OOVOOOVOO","WWOOOOOWW","WWWOOOWWW","BWWWVWWWB","BBBWWWBBB"] });
pictures.push({ name: "Crab (9 x 9)", rows: ["RYRYYYRYR","RRRYYYRRR","YRYVYVYRY","YRYRYRYRY","YRRRRRRRY","RRRRRRRRR","RRRRRRRRR","YRRRRRRRY","RYRYYYRYR"] });
pictures.push({ name: "Turtle (9 x 9)", rows: ["BBBYYYBBB","BBBVYVBBB","YYGGGGGYY","BGGOGOGGB","BGOGGGOGB","BGGOGOGGB","YYGGGGGYY","BBBGGGBBB","BBBBYBBBB"] });
pictures.push({ name: "Bee (9 x 9)", rows: ["BBWWBWWBB","BWWWBWWWB","BWWVYVWWB","BYYYYYYYB","BVVVVVVVB","BYYYYYYYB","BVVVVVVVB","BBYYYYYBB","BBBBVBBBB"] });
pictures.push({ name: "Octopus (9 x 9)", rows: ["BBPPPPPBB","BPPPPPPPB","PPPPPPPPP","PPVPPPVPP","PPPPPPPPP","PPPRRRPPP","PPPPPPPPP","PBPBPBPBP","PBPBPBPBP"] });
pictures.push({ name: "Chick (9 x 9)", rows: ["BBBYYYBBB","BBYYYYYBB","BYYVYVYYB","BYYYOYYYB","YYYYYYYYY","YYYYYYYYY","BYYYYYYYB","BBYYYYYBB","BBOOBOOBB"] });
// 10 x 10 pictures
pictures.push({ name: "Strawberry (10 x 10)", rows: ["BBBGGGGBBB","BGGGGGGGGB","BRRGGGGRRB","RRRRRRRRRR","RRYRRRRYRR","RRRRRRRRRR","BRRYRRYRRB","BRRRRRRRRB","BBRRRRRRBB","BBBBRRBBBB"] });
pictures.push({ name: "Carrot (10 x 10)", rows: ["BBGBGGBGBB","BBBGGGGBBB","BBBGGGGBBB","BBOOOOOOBB","BBYOOOOYBB","BBBOOOOBBB","BBBYOOYBBB","BBBOOOOBBB","BBBBOOBBBB","BBBBOOBBBB"] });
pictures.push({ name: "Pear (10 x 10)", rows: ["BBGGOOGGBB","BBBYYYYBBB","BBBYYYYBBB","BBYYYYYYBB","BYYYYYYYYB","BYYYYYYYYB","YYYYYYYYYY","YYYYYYYYYY","BYYYYYYYYB","BBYYYYYYBB"] });
pictures.push({ name: "Watermelon (10 x 10)", rows: ["BBBBBBBBBB","BBBBBBBBBB","RRRRRRRRRR","RRVRRRRVRR","RRRRVVRRRR","WRRRRRRRRW","GWRVRRVRWG","BGWRRRRWGB","BBGWWWWGBB","BBBGGGGBBB"] });
pictures.push({ name: "Corn (10 x 10)", rows: ["BBBBYYBBBB","BBBYYYYBBB","BBBYOOYBBB","BBBYYYYBBB","BGBYYYYBGB","BGGYOOYGGB","BGGYYYYGGB","BBGGYYGGBB","BBGGGGGGBB","BBBGGGGBBB"] });
pictures.push({ name: "Panda (10 x 10)", rows: ["BVVBBBBVVB","VVVWWWWVVV","BVWWWWWWVB","BWWWWWWWWB","WVVWWWWVVW","WWVWWWWVWW","WWWWVVWWWW","WWWWWWWWWW","BWWWWWWWWB","BBWWWWWWBB"] });
pictures.push({ name: "Lion (10 x 10)", rows: ["BBOOOOOOBB","BOOOOOOOOB","OOOYYYYOOO","OOYYYYYYOO","OOYVYYVYOO","OOYYYYYYOO","OOYYVVYYOO","OOOYWWYOOO","BOOOOOOOOB","BBOOOOOOBB"] });
pictures.push({ name: "Cherry (10 x 10)", rows: ["BBBBGGBBBB","BBBGBBGBBB","BBGBBBBGBB","BBGBBBBGBB","BRRRBBRRRB","RRRRRRRRRR","RWRRRRRRWR","RRRRRRRRRR","BRRRBBRRRB","BBBBBBBBBB"] });
// 11 x 11 pictures
pictures.push({ name: "Pineapple (11 x 11)", rows: ["BBBGBGBGBBB","BBBBGGGBBBB","BBBGGGGGBBB","BBBYYYYYBBB","BBYOYOYOYBB","BBYYOYOYYBB","BBYOYOYOYBB","BBYYOYOYYBB","BBYOYOYOYBB","BBYYOYOYYBB","BBBYYYYYBBB"] });
pictures.push({ name: "Tomato (11 x 11)", rows: ["BBBBBGBBBBB","BBBGGGGGBBB","BBRRGGGRRBB","BRRRRGRRRRB","RRRRRRRRRRR","RWRRRRRRRWR","RRRRRRRRRRR","RRRRRRRRRRR","BRRRRRRRRRB","BBRRRRRRRBB","BBBBBBBBBBB"] });
pictures.push({ name: "Eggplant (11 x 11)", rows: ["BBBBBGBBBBB","BBBBGGGBBBB","BBBGGGGGBBB","BBBVGVGVBBB","BBBVVVVVBBB","BBVVVVVVVBB","BBVVVVVVVBB","BVPVVVVVPVB","BVVVVVVVVVB","BVVVVVVVVVB","BBVVVVVVVBB"] });
pictures.push({ name: "Broccoli (11 x 11)", rows: ["BBBGGGGGBBB","BBGGGGGGGBB","BGGYGGGYGGB","GGGGGGGGGGG","GYGGGYGGGYG","GGGGGGGGGGG","BGGGGGGGGGB","BBBGWWWGBBB","BBBBWWWBBBB","BBBBWWWBBBB","BBBBWWWBBBB"] });
pictures.push({ name: "Orange (11 x 11)", rows: ["BBBBBGBBBBB","BBBBGGGBBBB","BBBOOOOOBBB","BBOOOOOOOBB","BOOOOOOOOOB","BOWOOOOOWOB","BOOOOOOOOOB","BOOOOOOOOOB","BBOOOOOOOBB","BBBOOOOOBBB","BBBBBBBBBBB"] });
pictures.push({ name: "Monkey (11 x 11)", rows: ["BBBOOOOOBBB","BBOOOOOOOBB","BOOOOOOOOOB","OOOYYOYYOOO","OYOYVYVYOYO","OOOYYYYYOOO","BOYYYVYYYOB","BOYYYYYYYOB","BOYRRRRRYOB","BBOYYYYYOBB","BBBOOOOOBBB"] });
pictures.push({ name: "Cow (11 x 11)", rows: ["BVBBBBBBBVB","BVVWWWWWVVB","BBWWWWWWWBB","BWWWWWWWWWB","BWVWWWWWVWB","BWWWWWWWWWB","BPPPPPPPPPB","BPVPPPPPVPB","BPPPPPPPPPB","BBPPPPPPPBB","BBBBBBBBBBB"] });
pictures.push({ name: "Grapes (11 x 11)", rows: ["BBBBBGBBBBB","BBBGGGGGBBB","BVVVVVVVVVB","VPVVPVPVVPV","VVVVVVVVVVV","BVVPVVVPVVB","BVVVVVVVVVB","BBVVVPVVVBB","BBBVVVVVBBB","BBBBVVVBBBB","BBBBBVBBBBB"] });
// 12 x 12 pictures
pictures.push({ name: "Pumpkin (12 x 12)", rows: ["BBBBBGGBBBBB","BBBBBGGBBBBB","BBOOOOOOOOBB","BOOOOOOOOOOB","OOOOOOOOOOOO","OOYYOOOOYYOO","OOOYOOOOYOOO","OOOOOYYOOOOO","OOYOYYYYOYOO","OOOYYYYYYOOO","BOOOOOOOOOOB","BBOOOOOOOOBB"] });
pictures.push({ name: "Mushroom (12 x 12)", rows: ["BBBBRRRRBBBB","BBRRRRRRRRBB","BRRWWRRWWRRB","RRRWWRRWWRRR","RWRRRRRRRRWR","RRRRRWWRRRRR","RRRRRRRRRRRR","BBBWWWWWWBBB","BBBWWWWWWBBB","BBBWVWWVWBBB","BBBWWWWWWBBB","BBWWWWWWWWBB"] });
pictures.push({ name: "Pepper (12 x 12)", rows: ["BBBBBGGBBBBB","BBBBGGGGBBBB","BBRRRGGRRRBB","BRRRRRRRRRRB","RRRRRRRRRRRR","RWRRRRRRRRWR","RWRRRRRRRRWR","RRRRRRRRRRRR","RRRRRRRRRRRR","BRRRRRRRRRRB","BRRRRBBRRRRB","BBRRBBBBRRBB"] });
pictures.push({ name: "Avocado (12 x 12)", rows: ["BBBBGGGGBBBB","BBBGYYYYGBBB","BBBGYYYYGBBB","BBGYYYYYYGBB","BBGYYYYYYGBB","BGYYYYYYYYGB","BGYYOOOOYYGB","BGYOOOOOOYGB","BGYOOOOOOYGB","BGYYOOOOYYGB","BBGYYYYYYGBB","BBBGGGGGGBBB"] });
pictures.push({ name: "Tiger (12 x 12)", rows: ["BOOBBBBBBOOB","BOOOOOOOOOOB","OOOOVOOVOOOO","OOOOOOOOOOOO","VOOWVOOVWOOV","OOOOOOOOOOOO","VOOOOWWOOOOV","OOOWWPPWWOOO","VOOWWWWWWOOV","BOOOWWWWOOOB","BBOOOOOOOOBB","BBBOOOOOOBBB"] });
pictures.push({ name: "Dog (12 x 12)", rows: ["BBBWWWWWWBBB","OOWWWWWWWWOO","OOWWWWWWWWOO","OOWVWWWWVWOO","OOWWWWWWWWOO","OOWWWWWWWWOO","BOWWWVVWWWOB","BBWWWWWWWWBB","BBWWWRRWWWBB","BBBWWRRWWBBB","BBBBWWWWBBBB","BBBBBBBBBBBB"] });
pictures.push({ name: "Chicken (12 x 12)", rows: ["BBBBBRRBBBBB","BBBBRRRRBBBB","BBBWWWWWWBBB","BBWWWWWWWWBB","BBWVWWWWVWBB","BBWWWYYWWWBB","BWWWWRRWWWWB","WWWWWWWWWWWW","WWWWWWWWWWWW","BWWWWWWWWWWB","BBWWWWWWWWBB","BBBOOBBOOBBB"] });
pictures.push({ name: "Radish (12 x 12)", rows: ["BBGBBGGBBGBB","BBBGBGGBGBBB","BBBBGGGGBBBB","BBBPPPPPPBBB","BBPPPPPPPPBB","BPPPPPPPPPPB","BPPPPPPPPPPB","BBWWWWWWWWBB","BBBWWWWWWBBB","BBBBWWWWBBBB","BBBBBWWBBBBB","BBBBBBBBBBBB"] });
// 13 x 13 pictures
pictures.push({ name: "Kiwi (13 x 13)", rows: ["BBBBOOOOOBBBB","BBOOGGGGGOOBB","BOGGGGGGGGGOB","BOGGGGVGGGGOB","OGGVGWWWGVGGO","OGGGWWWWWGGGO","OGVGWWWWWGVGO","OGGGWWWWWGGGO","OGGVGWWWGVGGO","BOGGGGVGGGGOB","BOGGGGGGGGGOB","BBOOGGGGGOOBB","BBBBOOOOOBBBB"] });
pictures.push({ name: "Onion (13 x 13)", rows: ["BBBBBGBGBBBBB","BBBBBGGGBBBBB","BBBBBVVVBBBBB","BBBBVVPVVBBBB","BBBVVPVPVVBBB","BBVVPVVVPVVBB","BVVPVVPVVPVVB","BVVPVVPVVPVVB","BVVPVVPVVPVVB","BVVPVVVVVPVVB","BBVVPVVVPVVBB","BBBVVVVVVVBBB","BBBBYBYBYBBBB"] });
pictures.push({ name: "Giraffe (13 x 13)", rows: ["BBBOBBBBBOBBB","BBBOBBBBBOBBB","BBBYYYYYYYBBB","OOBYYYYYYYBOO","BOYYOYYYOYYOB","BBYVYYYYYVYBB","BBYYYYOYYYYBB","BBYOYYYYYOYBB","BBBYYYYYYYBBB","BBBOOOOOOOBBB","BBBOVOOOVOBBB","BBBOOOOOOOBBB","BBBBOOOOOBBBB"] });
pictures.push({ name: "Sheep (13 x 13)", rows: ["BBWWBWWWBWWBB","BWWWWWWWWWWWB","WWWWWWWWWWWWW","WWWPPPPPPPWWW","PPWPPPPPPPWPP","BWWPVPPPVPWWB","WWWPPPPPPPWWW","WWWPPPVPPPWWW","BWWWPPPPPWWWB","BWWWWWWWWWWWB","BBWWWWWWWWWBB","BBBVVBBBVVBBB","BBBVVBBBVVBBB"] });
pictures.push({ name: "Jellyfish (13 x 13)", rows: ["BBBBPPPPPBBBB","BBPPPPPPPPPBB","BPPWPPPPPWPPB","BPWPPPPPPPWPB","PPPPPPPPPPPPP","PPPVPPPPPVPPP","PPPPPPPPPPPPP","PPPPPPPPPPPPP","BVBPBVPVBPBVB","BVBPBVPVBPBVB","BVBPBVPVBPBVB","BBBPBVBVBPBBB","BBBBBVBVBBBBB"] });
pictures.push({ name: "Peach (13 x 13)", rows: ["BBBBGGBGGBBBB","BBBBBBOBBBBBB","BBBPPPPPPPBBB","BBPPPPPPPPPBB","BPPPPPOPPPPPB","BPPRPPOPPRPPB","PPRRPPOPPRRPP","PPRRPPOPPRRPP","PPPRPPPPPRPPP","BPPPPPPPPPPPB","BPPPPPPPPPPPB","BBPPPPPPPPPBB","BBBBPPPPPBBBB"] });
// 14 x 14 pictures
pictures.push({ name: "Zebra (14 x 14)", rows: ["BWWBBBVVBBBWWB","BWPWBVVVVBWPWB","BBWWWVVVVWWWBB","BBWVWWWWWWVWBB","BBWWVWWWWVWWBB","BBWWWWWWWWWWBB","BBWVVWWWWVVWBB","BBWWWWWWWWWWBB","BBBWVWWWWVWBBB","BBBWWWWWWWWBBB","BBBPPPPPPPPBBB","BBBPVPPPPVPBBB","BBBPPPPPPPPBBB","BBBBPPPPPPBBBB"] });
pictures.push({ name: "Hippo (14 x 14)", rows: ["BVVBBBBBBBBVVB","BVVVVVVVVVVVVB","BBVVVVVVVVVVBB","BVVVVVVVVVVVVB","BVVWVVVVVVWVVB","BVVVVVVVVVVVVB","VVVVVVVVVVVVVV","VVVPPPPPPPPVVV","VVPPPPPPPPPPVV","VVPPVPPPPVPPVV","VVPPPPPPPPPPVV","BVVPPPPPPPPVVB","BVVPWWPPWWPVVB","BBVVVVVVVVVVBB"] });
pictures.push({ name: "Beet (14 x 14)", rows: ["BBGGBBGGBBGGBB","BBBGGBGGBGGBBB","BBBBGGGGGGBBBB","BBBBBGGGGBBBBB","BBBVVVVVVVVBBB","BBVVVVVVVVVVBB","BVVPVVVVVVPVVB","BVPVVVVVVVVPVB","BVVVVVVVVVVVVB","BVVVVVVVVVVVVB","BBVVVVVVVVVVBB","BBBVVVVVVVVBBB","BBBBBVVVVBBBBB","BBBBBBVVBBBBBB"] });
pictures.push({ name: "Lemon (14 x 14)", rows: ["BBBBBGGGGBBBBB","BBBBBBGGBBBBBB","BBBBYYYYYYBBBB","BBYYYYYYYYYYBB","BYYWYYYYYYWYYB","BYWYYYYYYYYWYB","YYYYYYYYYYYYYY","YYYYYYYYYYYYYY","BYYYYYYYYYYYYB","BYYYYYYYYYYYYB","BBYYYYYYYYYYBB","BBBBYYYYYYBBBB","BBBBBBYYBBBBBB","BBBBBBBBBBBBBB"] });
pictures.push({ name: "Mouse (14 x 14)", rows: ["BWWWBBBBBBWWWB","WWPWWBBBBWWPWW","WPPPWBBBBWPPPW","WWPWWWWWWWWPWW","BWWWWWWWWWWWWB","BBWWWWWWWWWWBB","BBWWVWWWWVWWBB","BBWWWWWWWWWWBB","BBWWWWWWWWWWBB","BBBWWWPPWWWBBB","BBBWWWWWWWWBBB","BBBBWWRRWWBBBB","BBBBBWWWWBBBBB","BBBBBBBBBBBBBB"] });
pictures.push({ name: "Deer (14 x 14)", rows: ["BYBYBBBBBBYBYB","BYYYBBBBBBYYYB","BBBYBBBBBBYBBB","BBBYOOOOOOYBBB","OOBOOOOOOOOBOO","BOOOOOOOOOOOOB","BBOOOOOOOOOOBB","BBOOVOOOOVOOBB","BBOOOOOOOOOOBB","BBBOOWWWWOOBBB","BBBOWWWWWWOBBB","BBBOWWVVWWOBBB","BBBBWWWWWWBBBB","BBBBBWWWWBBBBB"] });
// 15 x 15 pictures
pictures.push({ name: "Elephant (15 x 15)", rows: ["BBBBBPPPPPBBBBB","BPPPPPPPPPPPPPB","PPRRPPPPPPPRRPP","PRRRPPPPPPPRRRP","PRRRPVPPPVPRRRP","PRRRPPPPPPPRRRP","PPRRPPPPPPPRRPP","BPPPPPPPPPPPPPB","BBBBWPPPPPWBBBB","BBBBWPPPPPWBBBB","BBBBWBPPPBWBBBB","BBBBBBPPPBBBBBB","BBBBBBPPPBBBBBB","BBBBBBPPPBBBBBB","BBBBBBBPBBBBBBB"] });
pictures.push({ name: "Raccoon (15 x 15)", rows: ["BVVBBBBBBBBBVVB","VVVVBBBBBBBVVVV","VPVVWWWWWWWVVPV","BVVWWWWWWWWWVVB","BWWWWWWWWWWWWWB","BWVVVVWWWVVVVWB","WVVWVVWWWVVWVVW","WVVVVVWWWVVVVVW","WWWWWWWWWWWWWWW","BWWWWWWVWWWWWWB","BWWWWWVVVWWWWWB","BBWWWWWWWWWWWBB","BBBWWWWWWWWWBBB","BBBBWWWWWWWBBBB","BBBBBBWWWBBBBBB"] });
pictures.push({ name: "Bat (15 x 15)", rows: ["BBBBBVBBBVBBBBB","BBBBBVVBVVBBBBB","BBBBBVVVVVBBBBB","VBBBVVYVYVVBBBV","VVBBVVVVVVVBBVV","VVVBVVVVVVVBVVV","VVVVVVWVWVVVVVV","VVVVVVVVVVVVVVV","VVVVVVVVVVVVVVV","VPVVVVVVVVVVVPV","VBVVBVVVVVBVVBV","BBVBBVVVVVBBVBB","BBBBBBVVVBBBBBB","BBBBBBVBVBBBBBB","BBBBBBBBBBBBBBB"] });
pictures.push({ name: "Pomegranate (15 x 15)", rows: ["BBBBBRBRBRBBBBB","BBBBBRRRRRBBBBB","BBBBRRRRRRRBBBB","BBRRRRRRRRRRRBB","BRRRRRRRRRRRRRB","BRRRPPPPPPPRRRB","RRRPWPWPWPWPRRR","RRRPPWPWPWPPRRR","RRRPWPWPWPWPRRR","RRRRPPPPPPPRRRR","BRRRRRRRRRRRRRB","BRRRRRRRRRRRRRB","BBRRRRRRRRRRRBB","BBBRRRRRRRRRBBB","BBBBBBBBBBBBBBB"] });
pictures.push({ name: "Papaya (15 x 15)", rows: ["BBBBBGGGGGBBBBB","BBBBGOOOOOGBBBB","BBBGOOOOOOOGBBB","BBBGOOOOOOOGBBB","BBGOOOVVVOOOGBB","BBGOOVVVVVOOGBB","BGOOVVVVVVVOOGB","BGOOVVVVVVVOOGB","BGOOVVVVVVVOOGB","BGOOOVVVVVOOOGB","BGOOOOVVVOOOOGB","BGOOOOOOOOOOOGB","BBGOOOOOOOOOGBB","BBBGGOOOOOGGBBB","BBBBBGGGGGBBBBB"] });
pictures.push({ name: "Cabbage (15 x 15)", rows: ["BBBBBGGGGGBBBBB","BBBGGGGWGGGGBBB","BBGGGGWGWGGGGBB","BGGGGWGWGWGGGGB","BGGGWGGWGGWGGGB","GGGWGGGWGGGWGGG","GGWGGGGWGGGGWGG","GGGGGGGWGGGGGGG","GGGWGGGWGGGWGGG","GGGGWGGWGGWGGGG","BGGGGGWWWGGGGGB","BGGGGGGWGGGGGGB","BBGGGGGGGGGGGBB","BBBGGGGGGGGGBBB","BBBBBGGGGGBBBBB"] });

// ---------- Settings and game variables ----------
let slotCount = 5;
const PILE_COLS = 5; // how many spools can be picked at the start (the width of the pile)
// The campaign. "pic" is the picture number (0 = Heart, 1 = Smiley, 2 = Flower,
// 3 = Mushroom, 4 = Apple). To make your own level, add a line here.
const levels = [
  { pic: "Heart (6 x 6)", slots: 6, cap: 4 },     // 1-15: 6 x 6
  { pic: "Star (6 x 6)", slots: 6, cap: 4 },
  { pic: "Apple (6 x 6)", slots: 5, cap: 4 },
  { pic: "Fish (6 x 6)", slots: 5, cap: 4 },
  { pic: "Tree (6 x 6)", slots: 5, cap: 4 },
  { pic: "Duck (6 x 6)", slots: 4, cap: 4 },
  { pic: "Flower (6 x 6)", slots: 4, cap: 4 },
  { pic: "Cat (6 x 6)", slots: 4, cap: 4 },
  { pic: "Mushroom (6 x 6)", slots: 4, cap: 4 },
  { pic: "Heart (6 x 6)", slots: 3, cap: 4 },
  { pic: "Fish (6 x 6)", slots: 3, cap: 4 },
  { pic: "Duck (6 x 6)", slots: 3, cap: 4 },
  { pic: "Apple (6 x 6)", slots: 2, cap: 4 },
  { pic: "Cat (6 x 6)", slots: 2, cap: 4 },
  { pic: "Mushroom (6 x 6)", slots: 2, cap: 4 },
  { pic: "Star", slots: 6, cap: 4 },              // 16-30: 8 x 8
  { pic: "Heart", slots: 6, cap: 4 },
  { pic: "Fish", slots: 5, cap: 4 },
  { pic: "Duck", slots: 5, cap: 4 },
  { pic: "Bunny", slots: 5, cap: 4 },
  { pic: "Cat", slots: 4, cap: 4 },
  { pic: "Mushroom", slots: 4, cap: 4 },
  { pic: "Smiley", slots: 4, cap: 4 },
  { pic: "Pig", slots: 4, cap: 4 },
  { pic: "Penguin", slots: 4, cap: 4 },
  { pic: "Butterfly", slots: 4, cap: 4 },
  { pic: "Tree", slots: 3, cap: 4 },
  { pic: "Frog", slots: 4, cap: 4 },
  { pic: "Flower", slots: 4, cap: 4 },
  { pic: "Ladybug", slots: 3, cap: 4 },
  { pic: "Crab (9 x 9)", slots: 6, cap: 4 },      // 31-45: 9 x 9
  { pic: "Octopus (9 x 9)", slots: 6, cap: 4 },
  { pic: "Turtle (9 x 9)", slots: 6, cap: 4 },
  { pic: "Bee (9 x 9)", slots: 6, cap: 4 },
  { pic: "Owl (9 x 9)", slots: 6, cap: 4 },
  { pic: "Bear (9 x 9)", slots: 6, cap: 4 },
  { pic: "Chick (9 x 9)", slots: 5, cap: 4 },
  { pic: "Fox (9 x 9)", slots: 6, cap: 4 },
  { pic: "Crab (9 x 9)", slots: 2, cap: 4 },
  { pic: "Turtle (9 x 9)", slots: 4, cap: 4 },
  { pic: "Owl (9 x 9)", slots: 4, cap: 4 },
  { pic: "Octopus (9 x 9)", slots: 2, cap: 4 },
  { pic: "Bear (9 x 9)", slots: 4, cap: 4 },
  { pic: "Fox (9 x 9)", slots: 4, cap: 4 },
  { pic: "Bee (9 x 9)", slots: 4, cap: 4 },
  { pic: "Apple (10 x 10)", slots: 8, cap: 4 },   // 46-60: 10 x 10
  { pic: "Strawberry (10 x 10)", slots: 7, cap: 4 },
  { pic: "Corn (10 x 10)", slots: 5, cap: 4 },
  { pic: "Pear (10 x 10)", slots: 4, cap: 4 },
  { pic: "Panda (10 x 10)", slots: 3, cap: 4 },
  { pic: "Lion (10 x 10)", slots: 3, cap: 4 },
  { pic: "Cherry (10 x 10)", slots: 7, cap: 4 },
  { pic: "Apple (10 x 10)", slots: 4, cap: 4 },
  { pic: "Carrot (10 x 10)", slots: 4, cap: 4 },
  { pic: "Watermelon (10 x 10)", slots: 8, cap: 4 },
  { pic: "Corn (10 x 10)", slots: 3, cap: 4 },
  { pic: "Cherry (10 x 10)", slots: 6, cap: 4 },
  { pic: "Strawberry (10 x 10)", slots: 4, cap: 4 },
  { pic: "Carrot (10 x 10)", slots: 3, cap: 4 },
  { pic: "Watermelon (10 x 10)", slots: 6, cap: 4 },
  { pic: "Tomato (11 x 11)", slots: 8, cap: 4 },  // 61-75: 11 x 11
  { pic: "Pineapple (11 x 11)", slots: 7, cap: 4 },
  { pic: "Eggplant (11 x 11)", slots: 6, cap: 4 },
  { pic: "Grapes (11 x 11)", slots: 6, cap: 4 },
  { pic: "Orange (11 x 11)", slots: 4, cap: 4 },
  { pic: "Monkey (11 x 11)", slots: 6, cap: 4 },
  { pic: "Broccoli (11 x 11)", slots: 7, cap: 4 },
  { pic: "Eggplant (11 x 11)", slots: 5, cap: 4 },
  { pic: "Monkey (11 x 11)", slots: 5, cap: 4 },
  { pic: "Tomato (11 x 11)", slots: 5, cap: 4 },
  { pic: "Broccoli (11 x 11)", slots: 6, cap: 4 },
  { pic: "Grapes (11 x 11)", slots: 4, cap: 4 },
  { pic: "Cow (11 x 11)", slots: 8, cap: 4 },
  { pic: "Pineapple (11 x 11)", slots: 4, cap: 4 },
  { pic: "Cow (11 x 11)", slots: 7, cap: 4 },
  { pic: "Pepper (12 x 12)", slots: 8, cap: 4 },  // 76-90: 12 x 12
  { pic: "Pumpkin (12 x 12)", slots: 8, cap: 4 },
  { pic: "Dog (12 x 12)", slots: 8, cap: 4 },
  { pic: "Frog (12 x 12)", slots: 8, cap: 4 },
  { pic: "Chicken (12 x 12)", slots: 7, cap: 4 },
  { pic: "Avocado (12 x 12)", slots: 6, cap: 4 },
  { pic: "Radish (12 x 12)", slots: 8, cap: 4 },
  { pic: "Tiger (12 x 12)", slots: 5, cap: 4 },
  { pic: "Mushroom (12 x 12)", slots: 6, cap: 4 },
  { pic: "Pumpkin (12 x 12)", slots: 5, cap: 4 },
  { pic: "Tiger (12 x 12)", slots: 4, cap: 4 },
  { pic: "Frog (12 x 12)", slots: 5, cap: 4 },
  { pic: "Avocado (12 x 12)", slots: 4, cap: 4 },
  { pic: "Radish (12 x 12)", slots: 5, cap: 4 },
  { pic: "Chicken (12 x 12)", slots: 4, cap: 4 },
    { pic: "Kiwi (13 x 13)", slots: 12, cap: 4 },   // 91-105: 13 x 13
  { pic: "Onion (13 x 13)", slots: 10, cap: 4 },
  { pic: "Giraffe (13 x 13)", slots: 7, cap: 4 },
  { pic: "Jellyfish (13 x 13)", slots: 10, cap: 4 },
  { pic: "Sheep (13 x 13)", slots: 12, cap: 4 },
  { pic: "Peach (13 x 13)", slots: 6, cap: 4 },
  { pic: "Onion (13 x 13)", slots: 6, cap: 4 },
  { pic: "Sheep (13 x 13)", slots: 10, cap: 4 },
  { pic: "Jellyfish (13 x 13)", slots: 8, cap: 4 },
  { pic: "Peach (13 x 13)", slots: 5, cap: 4 },
  { pic: "Kiwi (13 x 13)", slots: 4, cap: 4 },
  { pic: "Giraffe (13 x 13)", slots: 4, cap: 4 },
  { pic: "Sheep (13 x 13)", slots: 7, cap: 4 },
  { pic: "Jellyfish (13 x 13)", slots: 6, cap: 4 },
  { pic: "Onion (13 x 13)", slots: 4, cap: 4 },
  { pic: "Lemon (14 x 14)", slots: 12, cap: 4 },  // 106-120: 14 x 14
  { pic: "Beet (14 x 14)", slots: 12, cap: 4 },
  { pic: "Mouse (14 x 14)", slots: 6, cap: 4 },
  { pic: "Hippo (14 x 14)", slots: 12, cap: 4 },
  { pic: "Lemon (14 x 14)", slots: 7, cap: 4 },
  { pic: "Mouse (14 x 14)", slots: 4, cap: 4 },
  { pic: "Deer (14 x 14)", slots: 8, cap: 4 },
  { pic: "Hippo (14 x 14)", slots: 10, cap: 4 },
  { pic: "Deer (14 x 14)", slots: 7, cap: 4 },
  { pic: "Beet (14 x 14)", slots: 8, cap: 4 },
  { pic: "Zebra (14 x 14)", slots: 12, cap: 4 },
  { pic: "Hippo (14 x 14)", slots: 8, cap: 4 },
  { pic: "Lemon (14 x 14)", slots: 5, cap: 4 },
  { pic: "Deer (14 x 14)", slots: 5, cap: 4 },
  { pic: "Zebra (14 x 14)", slots: 10, cap: 4 },
  { pic: "Bat (15 x 15)", slots: 12, cap: 4 },    // 121-135: 15 x 15
  { pic: "Papaya (15 x 15)", slots: 8, cap: 4 },
  { pic: "Cabbage (15 x 15)", slots: 4, cap: 4 },
  { pic: "Elephant (15 x 15)", slots: 12, cap: 4 },
  { pic: "Pomegranate (15 x 15)", slots: 7, cap: 4 },
  { pic: "Raccoon (15 x 15)", slots: 7, cap: 4 },
  { pic: "Elephant (15 x 15)", slots: 10, cap: 4 },
  { pic: "Pomegranate (15 x 15)", slots: 6, cap: 4 },
  { pic: "Bat (15 x 15)", slots: 5, cap: 4 },
  { pic: "Raccoon (15 x 15)", slots: 6, cap: 4 },
  { pic: "Papaya (15 x 15)", slots: 4, cap: 4 },
  { pic: "Pomegranate (15 x 15)", slots: 5, cap: 4 },
  { pic: "Elephant (15 x 15)", slots: 8, cap: 4 },
  { pic: "Bat (15 x 15)", slots: 4, cap: 4 },
  { pic: "Raccoon (15 x 15)", slots: 5, cap: 4 },
  { pic: "Frog (16 x 16)", slots: 12, cap: 4 },   // 50-53: 16 x 16
  { pic: "Frog (16 x 16)", slots: 10, cap: 4 },
  { pic: "Frog (16 x 16)", slots: 8, cap: 4 },
  { pic: "Frog (16 x 16)", slots: 6, cap: 4 },
  { pic: "Frog (20 x 20)", slots: 12, cap: 4 },   // 54-56: 20 x 20
  { pic: "Frog (20 x 20)", slots: 10, cap: 4 },
  { pic: "Frog (20 x 20)", slots: 8, cap: 4 }
];

let currentLevel = -1;  // -1 means free play
let progress = { stars: [], seeds: [] }; // stars per level, and the layout that worked
let retryBase = 0;      // where the search for a layout continues from
let undosUsed = 0;
let hintsUsed = 0;
let capacity = 4;
let pictureIndex = 0;

let state = null;      // the game being played right now
let initial = null;    // how the level looked at the start (used by Restart)
let proven = false;    // did the solver find a way to win?
let history = [];      // snapshots, used by Undo
let moves = 0;
let wins = 0;
let pulling = false;   // true while the yarn-pulling loop is running
let pullToken = 0;     // changes to stop an old pulling loop
const PULL_DELAY = 110; // milliseconds between yarn pieces (smaller = faster)let gameOver = false;
let gameOver = false;
let levelId = 0;       // changes whenever a level starts
let hintIndex = -1;    // which pile spool is highlighted by Hint
let pixelEls = [];     // the pixel squares on the screen

// ---------- Page elements ----------
const boardEl = document.getElementById("board");
const slotsEl = document.getElementById("slots");
const pileEl = document.getElementById("pile");
const statusEl = document.getElementById("status");
const noteEl = document.getElementById("note");
const fillEl = document.getElementById("progressFill");
const progressTextEl = document.getElementById("progressText");
const statsEl = document.getElementById("stats");
const winEl = document.getElementById("win");
const winMovesEl = document.getElementById("winMoves");
const pictureSelect = document.getElementById("pictureSelect");
const slotsSelect = document.getElementById("slotsSelect");
const capSelect = document.getElementById("capSelect");
const soundToggle = document.getElementById("soundToggle");
const levelInfoEl = document.getElementById("levelInfo");
const winStarsEl = document.getElementById("winStars");
const winNextBtn = document.getElementById("winNext");
const levelsMenu = document.getElementById("levelsMenu");
const levelsGrid = document.getElementById("levelsGrid");
const levelsTotalEl = document.getElementById("levelsTotal");
const settingsMenu = document.getElementById("settingsMenu");

// ---------- Part 2: the rules ----------
// "state" holds everything about a game:
//   size   - the picture is size x size pixels
//   cells  - the colour letter of each pixel (null = empty spot)
//   taken  - true for pixels that are already pulled out
//   pile   - the spools at the bottom (null = empty spot)
//   cols, rows - the shape of the pile
//   slots  - the spools in the middle (null = free slot)
//   total, left - how many pixels in total / still in the picture

// A pixel can be pulled only if it is in the bottom row,
// or the pixel below it is already gone
function isOpenPixel(taken, size, i) {
  const row = Math.floor(i / size);
  return row === size - 1 || taken[i + size];
}

// A spool can be picked only if it is in the top row,
// or the spool above it is already gone
function isOpenSpool(pile, cols, rows, i) {
  return i < cols || !pile[i - cols];
}

// For each colour: the pixel that would be pulled (lowest row first, then left to right)
function firstOpenByColor(s) {
  const found = {};
  for (let r = s.size - 1; r >= 0; r--) {
    for (let c = 0; c < s.size; c++) {
      const i = r * s.size + c;
      if (s.taken[i]) continue;
      const letter = s.cells[i];
      if (found[letter] !== undefined) continue;
      if (isOpenPixel(s.taken, s.size, i)) found[letter] = i;
    }
  }
  return found;
}

function freeSlotIndex(s) {
  return s.slots.indexOf(null);
}

// Moves a spool from the pile into the first free slot
function selectSpool(s, pileIndex) {
  const k = freeSlotIndex(s);
  const sp = s.pile[pileIndex];
  s.pile[pileIndex] = null;
  s.slots[k] = { id: sp.id, color: sp.color, left: sp.size };
  return k;
}

// Pulls ONE pixel: the first slot (left to right) that can pull does it.
// Returns what happened, or null if nothing can be pulled.
function pullOne(s) {
  const found = firstOpenByColor(s);
  for (let k = 0; k < s.slots.length; k++) {
    const sp = s.slots[k];
    if (!sp) continue;
    const i = found[sp.color];
    if (i === undefined) continue;

    s.taken[i] = true;
    s.left--;
    sp.left--;
    const finished = sp.left === 0;
    if (finished) s.slots[k] = null; // an empty spool leaves its slot
    return { pixel: i, slot: k, color: sp.color, finished: finished };
  }
  return null;
}

// Keeps pulling until nothing more can be pulled
function settle(s) {
  while (pullOne(s) !== null) { /* keep going */ }
}

function cloneState(s) {
  return {
    size: s.size, cols: s.cols, rows: s.rows, cells: s.cells,
    taken: s.taken.slice(),
    pile: s.pile.slice(),
    slots: s.slots.map(function (x) {
      return x ? { id: x.id, color: x.color, left: x.left } : null;
    }),
    total: s.total, left: s.left
  };
}

// Makes the list of spools. Each colour gets full spools, plus one
// smaller spool for any leftover, so the whole picture can be pulled.
function makeSpools(cells) {
  const counts = {};
  for (const letter of cells) {
    if (letter !== null) counts[letter] = (counts[letter] || 0) + 1;
  }
  const spools = [];
  let id = 0;
  for (const letter in counts) {
    const full = Math.floor(counts[letter] / capacity);
    const rest = counts[letter] % capacity;
    for (let k = 0; k < full; k++) spools.push({ id: id++, color: letter, size: capacity });
    if (rest > 0) spools.push({ id: id++, color: letter, size: rest });
  }
  return spools;
}

// Gives the same "random" numbers every time for the same seed
function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function levelSeed(level, attempt) {
  return (level + 1) * 100003 + attempt * 7919;
}

// "rand" is optional. Without it, the shuffle is truly random.
function shuffle(list, rand) {
  const next = rand || Math.random;
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    const t = list[i];
    list[i] = list[j];
    list[j] = t;
  }
  return list;
}

// Puts the spools into a pile that is PILE_COLS wide and builds a fresh game
function buildState(size, cells, spools) {
  const count = spools.length;
  const cols = PILE_COLS;
  const rows = Math.max(1, Math.ceil(count / cols));
  const pile = new Array(cols * rows).fill(null);
  for (let i = 0; i < count; i++) pile[i] = spools[i];

  const total = cells.filter(function (c) { return c !== null; }).length;
  return {
    size: size, cols: cols, rows: rows, cells: cells,
    taken: cells.map(function (c) { return c === null; }),
    pile: pile,
    slots: new Array(slotCount).fill(null),
    total: total, left: total
  };
}

// ---------- Part 3: the solver ----------
// Tries spool choices in the background.
// Returns { result: "yes" | "no" | "unknown", move: first spool to pick }
function solve(start, limit, maxMs) {
  const seen = new Set();
  let nodes = 0;
  let gaveUp = false;
  let firstMove = null;
  const t0 = Date.now();

  function dfs(s, depth) {
    if (s.left === 0) return true;
    if (freeSlotIndex(s) === -1) return false; // slots full: lost

    // Remember positions we already tried
    const key =
      s.taken.map(function (t) { return t ? "1" : "0"; }).join("") + "|" +
      s.pile.map(function (p) { return p ? "1" : "0"; }).join("") + "|" +
      s.slots.map(function (p) { return p ? p.id + ":" + p.left : "-"; }).join(",");
    if (seen.has(key)) return false;
    seen.add(key);

    nodes++;
    if (nodes > limit || (maxMs && nodes % 100 === 0 && Date.now() - t0 > maxMs)) {
      gaveUp = true;
      return false;
    }

    // Try spools that can pull right now first. It finds wins faster.
    const found = firstOpenByColor(s);
    const good = [];
    const idle = [];
    for (let i = 0; i < s.pile.length; i++) {
      const sp = s.pile[i];
      if (!sp || !isOpenSpool(s.pile, s.cols, s.rows, i)) continue;
      if (found[sp.color] !== undefined) good.push(i);
      else idle.push(i);
    }

    const order = good.concat(idle);
    for (const i of order) {
      const next = cloneState(s);
      selectSpool(next, i);
      settle(next);
      if (dfs(next, depth + 1)) {
        if (depth === 0) firstMove = i;
        return true;
      }
      if (gaveUp) return false;
    }
    return false;
  }

  const ok = dfs(start, 0);
  return { result: ok ? "yes" : (gaveUp ? "unknown" : "no"), move: firstMove };
}

// A short text that describes the level being built
function layoutKey() {
  return pictures[pictureIndex].name + "|" + slotCount + "|" + capacity;
}

// Shuffles the spools again and again until the solver finds a way to win.
// In a level, attempt number n always gives the same layout.
function generateState() {
  const pic = pictures[pictureIndex].rows;
  const size = pic.length;
  const cells = pic.join("").split("").map(function (c) {
    return c === "." ? null : c;
  });
  const spools = makeSpools(cells);

  // A level that was solved before: rebuild the same layout
  if (currentLevel >= 0) {
    const saved = progress.seeds[currentLevel];
        if (saved !== undefined && saved !== null &&
        progress.keys && progress.keys[currentLevel] === layoutKey()) {
      const rand = makeRng(levelSeed(currentLevel, saved));
      const s = buildState(size, cells, shuffle(spools.slice(), rand));
      return { state: s, proven: true, attempt: saved };
    }
  }

  const started = Date.now();
  let best = null;
  let ok = false;
  let found = null;
  for (let k = 0; k < 400 && Date.now() - started < 2500; k++) {
    const attempt = retryBase + k;
    const rand = currentLevel >= 0 ? makeRng(levelSeed(currentLevel, attempt)) : null;
    const s = buildState(size, cells, shuffle(spools.slice(), rand));
    best = s;
    if (solve(cloneState(s), 3000).result === "yes") {
      ok = true;
      found = attempt;
      break;
    }
  }
  if (!ok) retryBase += 400; // next search starts further on
  return { state: best, proven: ok, attempt: found };
}

// ---------- Part 4a: sound ----------
let audioCtx = null;

function beep(freq, length, type, delay, volume) {
  if (!soundToggle.checked) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();

    const start = audioCtx.currentTime + (delay || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume || 0.15, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + length);
  } catch (e) {}
}

function soundPlace() { beep(330, 0.12, "triangle"); }
function soundPull(n) { beep(500 + Math.min(n, 8) * 40, 0.08, "sine", 0, 0.1); }
function soundDone() {
  [523, 659, 784].forEach(function (f, i) { beep(f, 0.18, "triangle", i * 0.08); });
}
function soundBlocked() { beep(150, 0.2, "sawtooth", 0, 0.08); }
function soundStuck() {
  [400, 300, 200].forEach(function (f, i) { beep(f, 0.25, "sawtooth", i * 0.15, 0.08); });
}
function soundWin() {
  [523, 659, 784, 1047].forEach(function (f, i) { beep(f, 0.3, "triangle", i * 0.12); });
}

// ---------- Part 4b: drawing ----------
function makeSpoolEl(color, number) {
  const el = document.createElement("div");
  el.className = "spool";
  el.style.backgroundColor = colors[color];
  el.textContent = number;
  return el;
}

// Builds the picture squares (once per level)
function buildBoard() {
  boardEl.innerHTML = "";
  boardEl.style.gridTemplateColumns = "repeat(" + state.size + ", 1fr)";
  pixelEls = [];
  for (let i = 0; i < state.cells.length; i++) {
    const el = document.createElement("div");
    el.className = "pixel";
    const letter = state.cells[i];
    if (letter === null) el.classList.add("taken");
    else el.style.backgroundColor = colors[letter];
    boardEl.appendChild(el);
    pixelEls.push(el);
  }
  boardEl.classList.remove("enter");
  void boardEl.offsetWidth;
  boardEl.classList.add("enter");
}

// Makes the squares match the game (used by Undo)
function syncBoard() {
  for (let i = 0; i < pixelEls.length; i++) {
    pixelEls[i].classList.toggle("taken", state.taken[i]);
  }
}

function renderSlots() {
  slotsEl.innerHTML = "";
  // Up to 6 slots in one row. More than that go in two rows.
  const n = state.slots.length;
  const perRow = n <= 6 ? n : Math.ceil(n / 2);
  slotsEl.style.gridTemplateColumns = "repeat(" + perRow + ", minmax(0, 46px))";

  for (const sp of state.slots) {
    const slot = document.createElement("div");
    slot.className = "slot";
    if (sp) slot.appendChild(makeSpoolEl(sp.color, sp.left));
    slotsEl.appendChild(slot);
  }
}

const MAX_VISIBLE_ROWS = 5; // how many spool rows you can see

function visibleRows() {
  return Math.min(state.rows, MAX_VISIBLE_ROWS);
}

function renderPile() {
  pileEl.innerHTML = "";
  // For each column: the spools still left, from top to bottom
  const columns = [];
  for (let c = 0; c < state.cols; c++) {
    const list = [];
    for (let r = 0; r < state.rows; r++) {
      const i = r * state.cols + c;
      if (state.pile[i]) list.push(i);
    }
    columns.push(list);
  }
  for (let r = 0; r < visibleRows(); r++) {
    for (let c = 0; c < state.cols; c++) {
      const i = columns[c][r];
      const cell = document.createElement("div");
      cell.className = "cell";
      if (i !== undefined) {
        const sp = state.pile[i];
        const el = makeSpoolEl(sp.color, sp.size);
        el.dataset.index = i;
        if (!isOpenSpool(state.pile, state.cols, state.rows, i)) el.classList.add("locked");
        if (i === hintIndex) el.classList.add("hint");
        el.addEventListener("click", function () { tapSpool(i); });
        cell.appendChild(el);
      }
      if (r === visibleRows() - 1 && columns[c].length > visibleRows()) {
        const badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = "+" + (columns[c].length - visibleRows());
        cell.appendChild(badge);
      }
      pileEl.appendChild(cell);
    }
  }
  fitPile();
}

// Picks the biggest spool size that lets the whole pile fit in its space
function fitPile() {
  if (!state) return;
  const gap = 4;
  const w = pileEl.clientWidth - 12;   // minus the padding
  const h = pileEl.clientHeight - 12;
  const shown = visibleRows();
  const size = Math.max(22, Math.min(
    (w - gap * (state.cols - 1)) / state.cols,
    (h - gap * (shown - 1)) / shown,
    64
  ));
  pileEl.style.gridTemplateColumns = "repeat(" + state.cols + ", " + size + "px)";
  pileEl.style.gridAutoRows = size + "px";
  pileEl.style.setProperty("--cell", size + "px");
}

function updateInfo() {
  const done = state.total - state.left;
  fillEl.style.width = (state.total === 0 ? 0 : done / state.total * 100) + "%";
  progressTextEl.textContent = "Collected " + done + " / " + state.total + "  ·  Moves: " + moves;
}

function updateStats() {
  statsEl.textContent = "Levels won: " + wins;
}

function shake(el) {
  if (!el) return;
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
}

// A small yarn dot flies from the picture to the slot
function flyYarn(e, from) {
  const slotEl = slotsEl.children[e.slot];
  if (!slotEl) return;
  const to = slotEl.getBoundingClientRect();

  const dot = document.createElement("div");
  dot.className = "fly";
  dot.style.backgroundColor = colors[e.color];
  dot.style.left = (from.left + from.width / 2 - 7) + "px";
  dot.style.top = (from.top + from.height / 2 - 7) + "px";
  document.body.appendChild(dot);

  const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
  const dy = (to.top + to.height / 2) - (from.top + from.height / 2);

  // Two frames, so the dot is drawn at the start before it moves
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      dot.style.transform = "translate(" + dx + "px," + dy + "px) scale(0.6)";
    });
  });
  setTimeout(function () { dot.remove(); }, 450);
}

// ---------- Part 4c: saving ----------
const SAVE_KEY = "threadCollectorSave2";

function saveGame() {
  const data = {
    picture: pictureSelect.value,
    slots: slotsSelect.value,
    cap: capSelect.value,
    sound: soundToggle.checked,
    wins: wins,
    progress: progress
  };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) {}
}

function loadGame() {
  try {
    const text = localStorage.getItem(SAVE_KEY);
    if (!text) return;
    const data = JSON.parse(text);
    if (data.picture !== undefined) pictureSelect.value = data.picture;
    if (data.slots !== undefined) slotsSelect.value = data.slots;
    if (data.cap !== undefined) capSelect.value = data.cap;
    if (data.sound !== undefined) soundToggle.checked = data.sound;
    wins = data.wins || 0;
    if (data.progress) {
      progress.stars = data.progress.stars || [];
      progress.seeds = data.progress.seeds || [];
      progress.keys = data.progress.keys || [];
    }
  } catch (e) {}
}

// ---------- Part 4d: playing ----------
function tapSpool(i) {
  if (gameOver) return;
  const sp = state.pile[i];
  if (!sp) return;
  const spoolEl = pileEl.querySelector('[data-index="' + i + '"]');

  if (!isOpenSpool(state.pile, state.cols, state.rows, i)) {
    statusEl.textContent = "That spool is covered. Pick one from the edge.";
    soundBlocked();
    shake(spoolEl);
    return;
  }
  if (freeSlotIndex(state) === -1) {
    statusEl.textContent = pulling
      ? "Slots are full! Wait for a spool to finish."
      : "All slots are full!";
    soundBlocked();
    shake(spoolEl);
    return;
  }

  // Save the position first, so Undo can come back to it
  history.push({ state: cloneState(state), moves: moves });
  moves++;
  statusEl.textContent = "";
  hintIndex = -1;

  selectSpool(state, i);
  soundPlace();
  renderSlots();
  renderPile();
  updateInfo();
  startPulling();
}

// Pulls yarn one piece at a time. If it is already running,
// it simply carries on and also uses the newly picked spool.
function startPulling() {
  if (pulling) return;
  pulling = true;
  const myToken = ++pullToken;
  let count = 0;

  function tick() {
    if (myToken !== pullToken) return; // Undo or Restart stopped this loop

    const e = pullOne(state);
    if (e === null) {
      pulling = false;
      afterPulls();
      return;
    }

    count++;
    const from = pixelEls[e.pixel].getBoundingClientRect();
    pixelEls[e.pixel].classList.add("taken");
    flyYarn(e, from);
    if (e.finished) soundDone();
    else soundPull(count);
    renderSlots();
    updateInfo();
    setTimeout(tick, PULL_DELAY);
  }

  setTimeout(tick, 60);
}

function afterPulls() {
  if (state.left === 0) {
    win();
  } else if (freeSlotIndex(state) === -1) {
    gameOver = true;
    statusEl.textContent = "All slots are full and nothing can be pulled. Try Undo or Restart.";
    soundStuck();
  }
}

function win() {
  gameOver = true;
  wins++;

  const used = undosUsed + hintsUsed;
  const stars = used === 0 ? 3 : (used <= 3 ? 2 : 1);
  if (currentLevel >= 0 && stars > (progress.stars[currentLevel] || 0)) {
    progress.stars[currentLevel] = stars;
  }

  saveGame();
  updateStats();
  soundWin();
  const myLevel = levelId;
  setTimeout(function () {
    if (myLevel !== levelId || !gameOver) return;
    winStarsEl.textContent = currentLevel >= 0
      ? "★".repeat(stars) + "☆".repeat(3 - stars)
      : "";
    winMovesEl.textContent = "Undos used: " + undosUsed + " · Hints used: " + hintsUsed;
    if (currentLevel < 0) winNextBtn.textContent = "Next picture";
    else if (currentLevel + 1 < levels.length) winNextBtn.textContent = "Next level";
    else winNextBtn.textContent = "All levels";
    winEl.classList.remove("hidden");
  }, 600);
}

function undo() {
  if (history.length === 0 || state.left === 0) return;
  const snap = history.pop();
  state = snap.state;
  moves = snap.moves;
  gameOver = false;
  hintIndex = -1;
  statusEl.textContent = "";
  undosUsed++;

  pulling = false;
  pullToken++;      // stops the old pulling loop
  syncBoard();
  renderSlots();
  renderPile();
  updateInfo();
  startPulling();   // carries on from the restored position
}

function showHint(r) {
  if (r.result === "yes" && r.move !== null) {
    hintsUsed++;
    hintIndex = r.move;
    renderPile();
    statusEl.textContent = "Try the glowing spool.";
  } else if (r.result === "no") {
    statusEl.textContent = "No winning order exists from here. Try Undo.";
  } else {
    statusEl.textContent = "I can't find a win from here. It is probably lost. Try Undo.";
  }
}

function hint() {
  if (gameOver) return;
  statusEl.textContent = "Thinking...";
  setTimeout(function () {
    const copy = cloneState(state);
    settle(copy);
    if (copy.left === 0) {
      statusEl.textContent = "You are about to win!";
      return;
    }
    const r = solve(copy, 4000, 1500);
    if (r.result !== "unknown") {
      showHint(r);
      return;
    }
    statusEl.textContent = "Thinking harder...";
    setTimeout(function () {
      showHint(solve(copy, 40000, 4000));
    }, 30);
  }, 30);
}

// Plays the current layout from the beginning
function startPlay() {
  levelId++;
  state = cloneState(initial);
  history = [];
  moves = 0;
  pulling = false;
  pullToken++;gameOver = false;
  hintIndex = -1;
  winEl.classList.add("hidden");
  undosUsed = 0;
  hintsUsed = 0;
  levelInfoEl.textContent = currentLevel >= 0
    ? "Level " + (currentLevel + 1) + " of " + levels.length
    : "Free play (no stars)";
  statusEl.textContent = "";
  noteEl.textContent = proven
    ? "Checked: this layout can be won ✓"
    : "No winning order found in time. It may be impossible. Press New layout.";
  if (!proven) statusEl.textContent = "May be impossible. Open ⚙ and press New layout.";
  buildBoard();
  renderSlots();
  renderPile();
  updateInfo();
}

// Makes a spool layout for the chosen picture (or loads the level's layout)
function newLayout() {
  slotCount = Number(slotsSelect.value);
  capacity = Number(capSelect.value);
  pictureIndex = Number(pictureSelect.value);

  const made = generateState();
  initial = made.state;
  proven = made.proven;
  if (currentLevel >= 0 && made.proven && made.attempt !== null) {
    progress.seeds[currentLevel] = made.attempt;
        if (!progress.keys) progress.keys = [];
    progress.keys[currentLevel] = layoutKey();
  }
  saveGame();
  startPlay();
}

// Used when the player changes a setting: leave level mode
function freePlay() {
  currentLevel = -1;
  newLayout();
}

function nextPicture() {
  currentLevel = -1;
  pictureSelect.value = String((Number(pictureSelect.value) + 1) % pictures.length);
  newLayout();
}

// The "New layout" button
function shuffleButton() {
  if (currentLevel >= 0 && proven) {
    statusEl.textContent = "Levels have a fixed layout. Use Restart to try again.";
    return;
  }
  newLayout();
}

function startLevelNumber(i) {
  currentLevel = i;
  retryBase = 0;
  const lv = levels[i];
    const picNo = typeof lv.pic === "string"
    ? pictures.findIndex(function (p) { return p.name === lv.pic; })
    : lv.pic;
  pictureSelect.value = String(picNo);
  slotsSelect.value = String(lv.slots);
  capSelect.value = String(lv.cap);
  closeLevels();
  newLayout();
}

// ---------- Level list ----------
function isUnlocked(i) {
  return i === 0 || (progress.stars[i - 1] || 0) > 0;
}

function openLevels() {
  levelsGrid.innerHTML = "";
  let totalStars = 0;

  levels.forEach(function (lv, i) {
    const stars = progress.stars[i] || 0;
    totalStars += stars;
    const unlocked = isUnlocked(i);

    const b = document.createElement("button");
    b.className = "lvl";
    if (!unlocked) b.classList.add("locked");
    if (i === currentLevel) b.classList.add("current");
    b.textContent = unlocked ? String(i + 1) : "🔒";

    const small = document.createElement("small");
    small.textContent = "★".repeat(stars) || "\u00a0";
    b.appendChild(small);

    b.addEventListener("click", function () {
      if (unlocked) startLevelNumber(i);
    });
    levelsGrid.appendChild(b);
  });

  levelsTotalEl.textContent = "Stars: " + totalStars + " / " + levels.length * 3;
  levelsMenu.classList.remove("hidden");
}

function closeLevels() {
  levelsMenu.classList.add("hidden");
}

function resetProgress() {
  if (!confirm("Reset all level progress?")) return;
  progress = { stars: [], seeds: [] };
  saveGame();
  openLevels();
}

// The win card's button: next level, or next picture in free play
function nextAfterWin() {
  if (currentLevel < 0) {
    nextPicture();
  } else if (currentLevel + 1 < levels.length) {
    startLevelNumber(currentLevel + 1);
  } else {
    winEl.classList.add("hidden");
    openLevels();
  }
}

// ---------- Start ----------
pictures.forEach(function (p, i) {
  const opt = document.createElement("option");
  opt.value = i;
  opt.textContent = p.name;
  pictureSelect.appendChild(opt);
});

document.getElementById("undo").addEventListener("click", undo);
document.getElementById("hint").addEventListener("click", hint);
document.getElementById("restart").addEventListener("click", startPlay);
document.getElementById("shuffle").addEventListener("click", shuffleButton);
document.getElementById("nextPic").addEventListener("click", nextPicture);
document.getElementById("winNext").addEventListener("click", nextAfterWin);
document.getElementById("levelsBtn").addEventListener("click", openLevels);
document.getElementById("levelsClose").addEventListener("click", closeLevels);
document.getElementById("levelsReset").addEventListener("click", resetProgress);
pictureSelect.addEventListener("change", freePlay);
slotsSelect.addEventListener("change", freePlay);
capSelect.addEventListener("change", freePlay);

// The first level you haven't won yet
function firstUnfinishedLevel() {
  for (let i = 0; i < levels.length; i++) {
    if (!(progress.stars[i] > 0)) return i;
  }
  return levels.length - 1;
}

function closeSettings() {
  settingsMenu.classList.add("hidden");
}

document.getElementById("settingsBtn").addEventListener("click", function () {
  settingsMenu.classList.remove("hidden");
});
document.getElementById("settingsClose").addEventListener("click", closeSettings);
document.getElementById("shuffle").addEventListener("click", closeSettings);
document.getElementById("nextPic").addEventListener("click", closeSettings);

// Fit the spool pile again if the screen changes (rotating, browser bars)
window.addEventListener("resize", fitPile);

loadGame();
updateStats();
startLevelNumber(firstUnfinishedLevel());