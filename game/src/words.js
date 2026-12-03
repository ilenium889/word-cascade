// The dictionary: common English words of 3 to 7 letters that a submitted word must match.
// One space-separated string, so the file stays small; WORDS is the lookup set.
const WORD_TEXT = `
ability able about above absence abuse academy accept access account ace achieve acid acquire acre across act
action active actor actual acute adapt add admit adopt adore adult advance advice affair affect afford afraid
after again against age aged agency agenda agent ago agree ahead aid aide aim air airport airy alarm alas
album alcohol ale alert alike alive all alley allow alloy almost alone along aloud alpha already altar alter
always amaze amazing amber amend among amount amp ample amuse anchor ancient angel anger angle angry animal
ankle annual another answer ant anxiety anxious apart ape apology appeal appear apple apply appoint approve
april apron apt arc arch are area arena argue arise arm armor army aroma around arrange arrest arrive arrow
art article artist ash ashamed aside ask asleep aspect assault assert asset assign assist assume assure ate
athlete atlas attach attack attain attempt attend attic attract audio audit august aunt author autumn average
avoid awake award aware awe awful axe bacon bad badge bag bagel bake baker bald ball ban band bank bar bare
bark barn base bash basic basin basis bat bath bay beach beam bean bear beard beast beat beauty bed bee beef
been beer before beg begin begun behalf behave behind being belief bell below belt bench bend benefit bent
berry beside best bet beta bets better beyond bib bible big bike bill billion bin bird birth bit bite bits
bitter black blade blah blame blank blast blend bless blew blind block blood bloom blossom blow blue board
boast boat body boil bold bolt bomb bond bone bonus book boom boost boot border bore born borrow boss both
bother bottle bottom bought bounce bound bout bow bowl box boy brain branch brave bread break breath breeze
brick bridge brief bright bring broad broken bronze brook broom brother brown brush bubble bucket bud budget
bug build bulk bull bullet bump bun bunch burden burn burst bury bus bush busy but buy buyer cab cabin cable
cache cage cake call calm came camp can cane cap cape car card care carp cart cascade case cash cast castle
cat cats cave cell cent chain chair chance change channel chaos chap chapter char charge charity chart chase
chat cheap check cheek cheese chef chest chew chick chicken chief child chip choice choose chop church circle
cite citizen city civil clad claim clap class claw clay clean clear clerk clever click client cliff climate
climb clip cloak clock close cloth cloud club clue coach coast coat cod code coffee cog coil coin cold collect
college colony color colt column combat come comfort comic command comment common company compare compete
complex compose concept concern concert conduct cone confess confirm confuse connect consent consist consult
contact contain content contest context control convert cook cool cop cope copy cord core cork corn corner
correct cost cottage cotton couch could count county couple courage course court cousin cover cow coy cozy
crab crack craft crash crate crawl crazy cream create credit creek crew crib crime crisis crisp critic crop
cross crow crowd cruel crush cry crystal cub cube cue culture cup cure curious current curtain curve custom
cut cycle dab dad dam dame damp danger dare dark dart dash data date dawn day daze dead deal dear death debate
debt decade decide deck declare decline deed deem deep deer defeat defend define defy degree delay deliver
demand demo den dent deny depart depend deposit depth deputy derive desert design desire desk despite detail
detect develop device devote dew diagram dial diary dice did die died diet differ dig digital dim dime dine
ding dinner dip direct dirt dirty discuss disease dish dismiss display dive divide divorce dizzy dock doctor
does dog dogs doll dollar domain dome donate done door dose dot dots double doubt dove down dozen draft drag
drain drama draw dream dress drew drift drink drip drive drop drum drunk dry dual dub duck dude due duel dues
dug dull dumb dump dune during dust duty each eager eagle ear early earn earth ease east easy eat eats echo
edge edit educate eel eels effort egg eggs ego eight either elbow elder elect elegant element elf elite elk
elm else elves email embark empty enable end ends enemy energy engage engine enjoy enough ensure enter entire
entry envy epic equal equip era error escape essay estate eve even evening event every evil exact examine
example exceed except excite excuse exist exit expect expense expert explain explode explore export expose
express extend extra extreme eye face fact factor fade fail fair faith fake fall false fame family famous fan
fancy fans far fare farm fashion fast fat fate father fault favor fear feast feather feature fee feed feel
feet fell fellow felt female fence fern fever few fiction field fierce fifteen fifth fifty fig fight figure
file fill film fin final finance find fine finger finish fins fir fire firm first fish fist fit fitness fits
five fix fizz flag flame flap flash flat flavor flaw flea fled flee fleet flesh flex flight flip float flood
floor flour flow flu fluent fluid fly foam focus fog foil fold folk follow fond font food fool foot for force
ford fore forest forget fork form formal former fort forth fortune forty forward foul found four fowl fox
frame free freedom freeze fresh friend frog from front frost fruit fuel full fun fund funk funny fur fury
future gab gain gal galaxy gale gallery game gap gape gaps garage garden gas gasp gate gather gave gaze gear
gem gems gender gene general genius gent gentle genuine germ gesture get ghost giant gift gig gin girl git
give glad glam glance glass global glory glove glow glue goal goat god goes gold golf gone gong good gore got
govern gown grab grace grade grain gram grand grant grape graph grasp grass grave gray great green greet grey
grid grief grim grin grip grit grocery ground group grow growth grub guard guess guest guide guilty guitar
gulf gull gulp gum gums gun guns guru gush gust gut guts guy gym habit had hair half hall halo halt ham hand
handle hang happen happy hard harm harp harvest has hash hat hate haul have hawk hay hazard haze head heal
health heap hear heart heat heavy heel height held hell hello helm help hen her herb herd here hero hers
herself hey hid hidden hide high hill him himself hind hint hip hire his hiss history hit hits hive hoax hobby
hog hold hole holiday holy home hone honest honey honk honor hood hoof hook hoop hop hope hops horizon horn
horse hose host hot hotel hour house how however hub hue hug huge hull hum human humor hump hunt hurl hurry
hurt husband hush hut ice iced icon idea ideal idle ignore ill image imagine impact imply import impose
improve inch income indeed index indoor infant infect inform initial injury ink inn inner input insect inside
insist inspire install instead insult intact intake intend intense intent into invent invest invite involve
ion iron island isle issue itch item its itself jacket jail jam jams january jar jars jaw jaws jay jazz jeans
jerk jet jets jewel job jog join joint joke journal journey joy judge jug juice july jump june junior jury
just justice justify jut keel keen keep kept key keys kick kid kids kill kin kind king kingdom kiss kit
kitchen kite kits knee knew knife knit knock knot know known lab label labor lace lack lad ladder lady lag
laid lake lam lamb lamp land lane lap laps lard large largely lark lash last late laugh launch lava law lawn
laws lay layer lays lazy lead leaf league leak lean leap learn least leather leave lecture led left leg legal
legend lemon lend length lens lent less lesson let letter level liar liberal liberty library libs license lid
lids lie lies life lift light like likely lily limb lime limit line link lion lip lips liquid list listen lit
little live load loaf loan local locate lock loft log logic logs lone lonely long look loom loop loose lord
lore lose loss lost lot lots loud love low lower loyal luck lump lunch lung lure lurk lush machine mad made
mage magic maid mail main major make male mall malt mama man manage mane manner many map maps march mare
margin marine mark market married marry mars mart mask mass mast master mat match mate math matter may maybe
mayor maze mead meal mean measure meat media medical meek meet melody melt member memo memory men mend mental
mention menu meow mere merely mess met metal method mice mics middle mids might mild mile milk mill mind mine
minor mint minute mirror miss mission mist mistake mite mix moan mob mock mode model modern modest mold mole
mom moment money monitor monk month mood moon moor mop mope moral more morn morning moss most moth mother
motion motor mount mouse mouth move movie much mud mug mule mull mum muscle muse museum mush music must mute
mutual myself mystery myth nail name nap naps narrow nation native natural nature navy near nearly neat neck
need neglect neither nerve nest net nets network neutral never new news next nice nick nigh night nil nine
noble nobody nod node noise none noon nor norm normal north nose not note nothing notice notion noun novel now
nuclear nude numb number nurse nut oak oaks oars oat oath oats obey object observe obtain obvious occupy occur
ocean odd odds odor off offer office often ogre oil oils old olympic once one only onto open operate opinion
oppose opt option orb order ore organ origin other ought our out outcome outer outfit outline output outside
oven over owe owl own owner pace pack pact pad pads page paid pail pain paint pair pal palace pale palm pan
pane panel panic pant paper par parade parent park part party pass past pat path patient pats pattern pause
pay pea peace peak peanut pear peas peat peck peek peel peer pegs pelt pen pencil pens people pep pepper per
perfect perform perhaps period perk permit person pest pet pets pews phase phone photo phrase piano pick
picnic picture pie piece pies pig pigs pile pilot pin pine pink pins pint pioneer pipe pit pitch pits pity
place plain plan plane planet plant plastic plate play plea please pled plenty plod plot plow ploy plug plum
plus pocket pod pods poem poet point poke pole police policy polite poll pond pool poor pop pope popular pork
port pose posh possess post pot potato pots pound pour pout pow powder power praise pray precise predict
prefer prep prepare present press pretty prevent prey price pride priest primary prime prince print prior
prison private prize problem proceed process produce product profile profit program project promise prompt
proof prop proper propose protect proud prove provide pry public pug pull pulse pump pun punch punish pup
pupil pure purple purpose push put quality quarter queen quick quiet quit quite quiz quote rabbit race rack
radio rag rage raid rail rain raise rake rally ram ran random rang range rank rant rap rapid raps rare rash
rat rate rather rats rave raw ray rays reach react read ready real realm reap rear reason rebel recall receive
recent recipe record recover red reduce reed reef reel refer reflect reform refuse regard region regret
regular rein relate release relief rely remain remark remedy remind remote remove rent repair repeat replace
reply report request require rescue reserve resist resolve resort respect respond rest result retain retire
return reveal revenue review reward rib ribs rice rich rid ride rig right rigs rim rime ring rink riot rip
ripe rise risk river road roam roar roast rob robe rock rod rode rods role roll roof room root rope rose rosy
rot rote rots rough round route rove row rows royal rub rubs rude rug rugs ruin rule rum rump run runs runt
rural rush rust rut ruts sack sad safe sag saga sage said sail salad salary sale salt same sample sand sane
sang sank sap saps sash sat satisfy sauce save saw saws say says scab scale scan scar scene scheme school
science scope score scout scrap scream screen screw scum sea seal seam sear search seas season seat second
secret sect section sector secure see seed seek seem seen seep seer sees select self sell send senior sense
sent series serious serve session set sets settle seven several severe sew sewn sex shad shade shadow shake
shall sham shame shape share sharp shave shaw she shed sheep sheet shelf shell shelter shift shine ship shirt
shock shoe shoot shop shore short shot should shout show shower shut shy sick side sigh sight sign signal
silence silk sill silly silver similar simple sin since sing single sink sins sip sir sire sirs sister sit
site sits six size skew ski skid skill skin skip skirt skis sky slab slam slap slave sled sleep slew slice
slid slide slight slim slip slit slope slot slow slug slum slur sly small smart smell smile smoke smooth smug
snag snake snap snip snob snow snub snug soak soap soar sob sobs soccer social sock sod soda sofa soft soil
solar sold soldier sole solid solo solve some son song sons soon soot sore sorry sort soul sound soup sour
source south sow sows soy spa space span spar spare spat speak special species speech speed spell spend sphere
spill spin spirit spit split spoil spoke spoon sport spot spray spread spring spur spy square squeeze stable
stadium staff stage stair stake stand star stare start state station stay steady steak steal steel steep stem
step stick stiff still sting stir stock stomach stone stood stool stop store storm story stove strange strap
straw stream street stress stretch strict strike string strip stroke strong student studio study stuff stupid
sty style sub subject submit success such sudden sue suffer sugar suggest suit sum summer sun sup super supply
support suppose sure surface survey survive suspect sustain swallow swear sweat sweep sweet swim swing switch
symbol symptom system tab table tabs tack tact tag tags tail take tale talk tall tame tamp tan tang tank tap
tape taps tar target tarp tart task taste taut tax taxi tea teach teal team tear teas tech teem tell temp
temple ten tend tennis tent term tern test text than thank that thaw the their them then theory there these
they thick thief thin thing think third this thou though thought threat three throat through throw thud thug
thumb thus tick ticket tide tidy tie tied tier ties tight tile till tilt time tin tint tiny tip tips tire
title toad toast today toe toes tofu toil toilet told toll tomato tomb tome ton tone tong tongue tonight tons
too took tool toot tooth top total touch tough tour tow toward towel tower town toy trace track trade traffic
trail train transit travel tray treat tree trend trial tribe trick trip troop trouble truck true trust truth
try tub tube tug tune turn twelve twenty twice twin two type typical ugly unable uncle under union unit united
unless until upon upper upset urban urge use used useful usual vague valid valley value van various vary vast
vat vehicle vendor venture verb verse version very vet via victim victory video view village violate virtual
virus visible vision visit visual vital vivid voice volume vote vow voyage wag wage wait wake walk wall want
war warm warn was wash waste watch water wave wax way weak wealth weapon wear weather web wed wedding week
weigh weird welcome well west wet what wheel when where which while white who whole whose why wide wife wig
wild will win wind window wine wing winner winter wipe wire wisdom wise wish wit with within without witness
wok wolf woman won wonder wood wool word work world worry worth would wound wow wrap wrist write wrong yak yam
yap yard yaw year yell yellow yes yet yew yield you young your youth zap zen zero zip zone zoo zoom
zebra yacht yoga yolk yarn yearn yeast quilt quartz oasis onyx ember nova pixel laser mango melon maple marble octopus penguin tiger tulip turtle violet walnut xenon zipper
`;

export const WORDS = new Set(WORD_TEXT.split(/\s+/).filter(Boolean));
export const WORD_LIST = [...WORDS];
