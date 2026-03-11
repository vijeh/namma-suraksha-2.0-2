import React, { useState, useEffect, useRef, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import useStore from '../store/useStore';
import usePageBackground from '../hooks/usePageBackground';
import { KANNADA_STORIES } from './storiesKannada';

/* ── Karnataka Stories Library ──────────────────────────────── */
const KARNATAKA_STORIES = [
    {
        id: 1,
        title: 'Kempegowda — The Founder of Bengaluru',
        category: 'History',
        era: '1537 AD',
        duration: '12 min',
        emoji: '🏙️',
        color: '#ffaa00',
        author: 'Karnataka History',
        text: `In the year 1537, a visionary chieftain named Hiriya Kempegowda I, a feudal lord under the Vijayanagara Empire, founded the city of Bengaluru. Legend has it that while hunting in the forests near the Hesaraghatta area, he came upon a humble peasant woman who was cooking a meal. To his surprise, even the timid hare was chasing the hunting dogs around her fire, a sign that this land made even the weak bold and brave.

Taking this as a divine omen, Kempegowda decided that this was the place where his great city would rise. He sought permission from King Achyuta Deva Raya of Vijayanagara and received the blessing to build a mud fort and establish the city of Bengaluru, named after the boiled beans, or "benda kalu," that the old woman had offered him.

Kempegowda built a strong mud fort, four watchtowers at the four corners of the city, and designed wide roads in a grid pattern that still form the heart of old Bengaluru today. He established bustling markets called "petes" — Chickpete, Doddapete, Ballepete — that became centers of trade and commerce.

His four watchtowers still stand today: at Lalbagh, Ulsoor, Mekhri Circle, and Gavi Gangadhareshwara temple. They were built not just as lookout posts, but as markers of the boundaries of his flourishing city.

Kempegowda was not just a builder but also a great ruler who cared deeply for his people. He created the Dharmaraya Swami temple, dug countless tanks for water supply, and planted gardens for the citizens to enjoy. He envisioned a city of prosperity, harmony, and justice.

Today, a magnificent statue of Kempegowda stands tall at Kempegowda International Airport, welcoming every traveler who arrives in the city he built nearly 500 years ago. Every time you navigate the streets of Bengaluru — a city now known as the Silicon Valley of India — remember that it was born from the vision of one remarkable man who saw a city in a forest.

As you drive through the modern streets of Bengaluru, you drive through the dream of Hiriya Kempegowda, the man who gave this great city its heart.`,
    },
    {
        id: 2,
        title: 'Tipu Sultan — The Tiger of Mysore',
        category: 'History',
        era: '1750–1799 AD',
        duration: '15 min',
        emoji: '🐯',
        color: '#ff6b35',
        author: 'Karnataka History',
        text: `"Better to live a day like a tiger than a thousand years like a jackal." These immortal words belong to Fateh Ali Khan Tipu Sultan, the ruler of Mysore who became one of the most formidable opponents the British East India Company ever faced in India.

Born on November 20, 1750, in Devanahalli — a town just outside modern Bengaluru — Tipu Sultan grew up watching his father Hyder Ali fight the British and their allies. From his earliest years, he trained in the arts of war, strategy, and governance with extraordinary dedication.

Tipu Sultan was a pioneer in many ways. He was among the first rulers in the world to deploy iron-cased rockets as weapons of war — the famous Mysorean rockets that terrorized British forces and later influenced the development of modern rocketry by William Congreve. The British were so astonished by these weapons that they shipped captured rockets back to England for study.

He established a navy, built roads and irrigation systems, introduced a new calendar, and promoted trade with countries in the Middle East and Europe. He planted forests and called himself "Citizen Tipu" in correspondence with the French Republic, showing his admiration for liberty and republican ideals.

The Fourth Anglo-Mysore War in 1799 brought the combined forces of the British, the Nizam of Hyderabad, and the Maratha Empire against his capital Srirangapatna. Outnumbered and betrayed by his own generals, Tipu Sultan chose to fight rather than surrender.

On May 4, 1799, when the breach in the walls of Srirangapatna was made, Tipu Sultan rode out to fight alongside his soldiers. He was hit by multiple bullets but continued fighting. When a British soldier tried to steal the jewels from his belt, Tipu Sultan had enough strength to wound him with his sword before he fell.

He died with his sword in his hand, facing his enemies — as the tiger he had always proclaimed himself to be. His Srirangapatna fort, his beautiful Dariya Daulat summer palace, and his stunning Tipu Sultan Summer Palace in Bengaluru still stand as monuments to his remarkable reign.

To drive through Karnataka today is to drive through the land where this extraordinary man fought and dreamed — a land he loved fiercely and defended till his last breath.`,
    },
    {
        id: 3,
        title: 'Sangolli Rayanna — The Brave Heart of Karnataka',
        category: 'History',
        era: '1798–1831 AD',
        duration: '10 min',
        emoji: '⚔️',
        color: '#ff3366',
        author: 'Karnataka History',
        text: `In the villages and fields of north Karnataka, the name Sangolli Rayanna is spoken with reverence and pride. He was the commander-in-chief of Kittur and a fierce warrior who chose death over surrender to the British East India Company.

Rayanna was born in 1798 in Sangolli village of Bailhongal taluk in Belagavi district. He served as the military chief under Kittur Chennamma, the brave queen of Kittur who became the first ruler in India to lead an armed uprising against the British in 1824 — even before the famous mutiny of 1857.

When Chennamma was captured and imprisoned in Bailhongal fort, Rayanna refused to accept defeat. He continued the resistance, becoming a guerrilla fighter. He organized raids on British treasuries, freed political prisoners, and inspired ordinary farmers and workers to resist the colonial power.

His tactics were brilliant — he would strike fast, disappear into the forests and villages, and strike again. The British found him nearly impossible to catch. He sabotaged British supply lines, burned bridges and roads, and kept the flame of resistance burning long after Kittur had fallen.

His motto was simple and powerful: "Die fighting, never surrender." He told his followers, "The British have our queen imprisoned, but they cannot imprison our spirit."

Eventually, betrayed by an informer, Sangolli Rayanna was captured by the British in 1831. He was publicly hanged near Nandagad in Belagavi on January 26, 1831, to serve as a warning to others. But instead of crushing the resistance, his martyrdom only deepened it.

Today, Sangolli Rayanna is a legend in Karnataka. His statue stands proudly in front of the Vidhana Soudha in Bengaluru, and his image appears on the 100-rupee note issued by the Reserve Bank of India. Each year, on his death anniversary, Karnataka honors his memory with ceremonies and tributes.

When you drive past the Vidhana Soudha, look for his statue — the brave warrior who gave his life so that his people might one day be free.`,
    },
    {
        id: 4,
        title: 'Kittur Chennamma — India\'s First Freedom Warrior',
        category: 'History',
        era: '1778–1829 AD',
        duration: '10 min',
        emoji: '👑',
        color: '#9c6bff',
        author: 'Karnataka History',
        text: `Long before the Rani of Jhansi raised her sword, long before the Sepoy Mutiny of 1857, a Karnataka queen named Kittur Chennamma stood up against the might of the British East India Company. She is regarded as one of the first rulers in India to lead an armed rebellion against colonial rule.

Born in 1778 in the village of Kakati near Belagavi, Chennamma was married to Raja Mallasarja of Kittur, a prosperous kingdom in north Karnataka. She received training in warfare, horse riding, and statecraft from an early age — skills that would define her destiny.

When her husband died in 1816 and their young son passed away soon after, the British East India Company saw an opportunity. Invoking the infamous "Doctrine of Lapse" — a policy that denied rulers the right to adopt heirs — they attempted to annex the kingdom of Kittur in 1824.

Chennamma refused to surrender. She wrote to the British Governor-General, declaring that Kittur was a sovereign kingdom and could not be absorbed by the company. When her letter was ignored, she prepared for war.

In October 1824, British forces under Collector St. John Thackeray marched on Kittur. Chennamma personally led her army into battle. In fierce fighting, the British forces suffered a stunning defeat — Thackeray himself was killed in the battle. The British were forced to negotiate a truce.

But peace was not to last. Two months later, in December 1824, the British returned with a much larger force. Kittur's walls fell, Chennamma was captured, and she was imprisoned in Bailhongal fort.

She spent the remaining years of her life as a prisoner, refusing British terms for release that required surrendering her kingdom. She died in captivity in 1829, never surrendering, never breaking.

Chennamma is celebrated every year with "Kittur Utsava" in October. Her statue stands near the Parliament House in New Delhi — a recognition from the nation that she was among the first to say "no" to colonial rule.

She was a queen, a warrior, a symbol of courage. In her story, Karnataka found its voice.`,
    },
    {
        id: 5,
        title: 'Sir M. Visvesvaraya — Engineer of Modern India',
        category: 'History',
        era: '1860–1962 AD',
        duration: '11 min',
        emoji: '⚙️',
        color: '#00b4ff',
        author: 'Karnataka History',
        text: `When it rained over Pune and the dirty water of flooded drains seeped into the city's drinking water supply, a young engineer named Mokshagundam Visvesvaraya created a new filtration system that saved the city from disease. That was just one of the many occasions when this extraordinary man from Karnataka changed the lives of thousands.

Born on September 15, 1860, in Muddenahalli village in Chikkaballapur district of Karnataka, Mokshagundam Visvesvaraya — affectionately called Sir MV — came from a humble family but had an extraordinary mind. He studied Civil Engineering at the College of Engineering, Pune, and graduated at the top of his class.

His first great achievement was designing the automatic sluice gates for the Khadakwasla Dam near Pune. These gates, revolutionary for their time, could open automatically when water pressure reached a critical level, preventing dam failure. The design was so remarkable that it was replicated at Tigra Dam in Gwalior and elsewhere.

When he returned to Mysore and was appointed the Dewan (Prime Minister) of Mysore in 1912, he transformed the state. He established Mysore University, organized the Mysore Industrial Commission, promoted silk industry, planned the hydroelectric works at Shivanasamudra, and laid the foundation for Krishna Raja Sagara dam — one of the largest reservoir dams in Asia at the time.

Under his leadership, Mysore became one of the most progressive states in India. He believed deeply in education: "Every minute of your life is priceless," he would say, and he lived those words — he worked with unflagging energy until he was well into his 90s.

He received the Bharat Ratna, India's highest civilian honor, in 1955. He was also knighted by the British King George V. He lived to be 101 years old, working and writing almost until the very end.

In Karnataka, his birthday — September 15 — is celebrated as Engineers' Day across India.

When you cross a bridge in Karnataka, when you use the water stored in its great reservoirs, when you visit the industrial hubs of the state, you are experiencing the legacy of one man who believed that a country grows when its people think, plan, and build.`,
    },
    {
        id: 6,
        title: 'The Yakshagana — Karnataka\'s Living Epic Theatre',
        category: 'Culture',
        era: 'Ancient tradition',
        duration: '8 min',
        emoji: '🎭',
        color: '#00ff88',
        author: 'Karnataka Folklore',
        text: `Deep in the coastal districts of Karnataka — in Dakshina Kannada, Udupi, and Uttara Kannada — when the harvest season ends and the earth rests, a thousand-year-old theatrical art form wakes up. This is Yakshagana, and it is unlike anything else in the world.

Yakshagana is a traditional theatre combining dance, music, dialogue, costume, and improvisation. Performers don elaborate headdresses called "pagade," costumes made of bright silk, and face paint of striking colors — red for warriors and demons, white for good characters, green and gold for gods. The makeup alone takes hours to apply.

A Yakshagana performance typically begins at dusk and runs through the night until dawn — an entire night of storytelling drawn from the great Hindu epics: the Mahabharata, the Ramayana, and the Puranas. The stage is a simple open ground, the troupe travels from village to village, and people come from miles around to watch.

The music is played by "Bhagavatha" — the lead singer who narrates and sings while the performers dance and act. The Chenda drum beats build tension in battle scenes; slow melodic singing marks emotional moments. Performers must be skilled dancers, singers, actors, and improvisers all at once.

What makes Yakshagana unique is the element of improvisation. When the audience throws a challenge — a complex philosophical question, a riddle, a new situation — the performer must respond in the moment through song and gesture. This improvisation is passed down through generations of gurukula training.

The most dramatic characters are the demons — Asuras — who wear enormous headdresses and stomp through the stage with earth-shaking energy. Paradoxically, many audiences say that watching the demons is the most thrilling part of the show.

Today, Yakshagana academies are found across Coastal Karnataka, and the art has been honored by the Sangeet Natak Akademi. But its true home remains the open village ground, where floodlights replace moonlight, and a thousand people sit on the damp earth to watch Krishna speak, Karna fight, and Draupadi weep — stories as old as civilization, told fresh for one more night.

The next time you visit the Karnataka coast, find a Yakshagana performance. Stay through the night if you can. By morning, you will understand why it has survived a thousand years.`,
    },
    {
        id: 7,
        title: 'Basavanna and the Vachana Movement',
        category: 'Philosophy',
        era: '12th Century AD',
        duration: '9 min',
        emoji: '📿',
        color: '#ff8800',
        author: 'Karnataka History',
        text: `In the 12th century, in the kingdom of the Kalachuri dynasty, a man named Basavanna had a dream — not of power or wealth, but of a world without caste, without ritual, without the barriers that divided humanity.

Born around 1134 AD in Bagevadi, a village in what is now Bijapur district of Karnataka, Basavanna grew up in a Brahmin family but rejected the rigid caste hierarchies of his time from an early age. As a young man, he refused to perform his sacred thread ceremony — a key rite of upper-caste Hinduism — saying that all people are equal in the eyes of God.

He came to serve as a minister in the court of King Bijjala II in Kalyana (modern Basavakalyan in Karnataka). But his real revolution was happening not in the palace halls but in a people's assembly he created called the "Anubhava Mantapa" — the Hall of Spiritual Experience.

The Anubhava Mantapa was extraordinary. It welcomed people of all castes — cobblers, washermen, farmers, weavers, women — who would sit together as equals to discuss philosophy, ethics, and spirituality. In a society where these people could not even worship in the same temple, this was revolutionary.

From these gatherings came the "Vachanas" — short, profound poems in the Kannada language that spoke of devotion to Shiva, rejection of caste, compassion for the poor, and the equality of all human beings. Basavanna's own Vachanas are masterpieces of simplicity and depth.

One of his most famous Vachanas says: "The rich will make temples for Shiva. What shall I, a poor man, do? My legs are pillars, the body the shrine, the head a cupola of gold. Listen, O lord of the meeting rivers, things standing shall fall, but the moving ever shall stay."

Basavanna and his followers — called Sharanas — faced fierce opposition from the established order. Eventually, the persecution they suffered led to conflict and Basavanna's death around 1167 AD.

But his Vachanas survived. Today, more than eight hundred years later, they are studied in universities, recited in homes, and performed on stages across Karnataka. His philosophy — called Lingayatism — has millions of followers.

Basavanna imagined a world of equality eight centuries before modern democracy. He gave Karnataka one of its greatest intellectual gifts: the belief that every human being deserves dignity.`,
    },
    {
        id: 8,
        title: 'The Vijayanagara Empire — Karnataka\'s Golden Age',
        category: 'History',
        era: '1336–1565 AD',
        duration: '13 min',
        emoji: '🏛️',
        color: '#ffd700',
        author: 'Karnataka History',
        text: `In 1336, two brothers named Harihara and Bukka stood on the banks of the Tungabhadra river and founded a kingdom. They named it Vijayanagara — "City of Victory." What grew from that act of faith became one of the greatest empires in Indian history, and its ruins at Hampi today are a UNESCO World Heritage Site.

The Vijayanagara Empire lasted for over two centuries, protecting southern India from the invasions of the Deccan Sultanates and creating a flourishing civilization of art, literature, architecture, and commerce that dazzled visitors from Europe, Persia, and China.

The empire reached its peak under Krishnadevaraya, who ruled from 1509 to 1529. He was a warrior, a poet, a philosopher, and an administrator of outstanding ability. Foreign travelers who visited his court described the city of Vijayanagara as the most magnificent city they had ever seen — larger than Rome, richer than any court in Asia.

Christovao de Figueiredo, a Portuguese visitor, wrote: "The city of Vijayanagara is such that the pupil of the eye has never seen a place like it, and the ear of intelligence has never been informed that there existed anything equal to it in the world."

The city had elaborate water supply systems, magnificent temples including the Virupaksha and Vittala temples, a bazaar street — the Hampi Bazaar — that stretched for miles, royal pavilions, an elephant stable fit for 11 royal elephants, and a queen's bathhouse of extraordinary elegance.

Krishnadevaraya honored learning — he maintained the "Ashtadiggajas," eight great literary scholars who adorned his court. He himself was a gifted poet who wrote in Telugu and Sanskrit. He was also known for his justice: once, when his own son was accused of a crime, he did not spare him punishment.

The empire fell in 1565 at the Battle of Talikota, when a coalition of Deccan Sultanates defeated the Vijayanagara army and sacked the capital. Historians say that the destruction was so complete that the city never recovered, and travelers coming through fifty years later found only ruins.

But those ruins speak. Today, when you walk through Hampi — over the stone chariot of the Vittala temple, past the Lotus Mahal, along the Tungabhadra riverside — you walk through the ghost of a civilization that lasted two centuries and gave Karnataka its golden age. Nothing has silenced the stones of Hampi yet.`,
    },
    {
        id: 9,
        title: 'Akkamahadevi — The Fearless Poetess-Saint',
        category: 'Philosophy',
        era: '12th Century AD',
        duration: '8 min',
        emoji: '🌸',
        color: '#ff9eb5',
        author: 'Karnataka Folklore',
        text: `In the 12th century, a young woman in Karnataka made a choice that scandalized the entire kingdom. She discarded her fine silk clothes, walked away from a royal marriage, and went wandering through the land dressed only in branches and leaves, singing ecstatic poetry to a God named Shiva — a God she called her only true husband.

Her name was Akkamahadevi, and she is one of the most extraordinary figures in the history of Karnataka.

Born in Udutadi village in present-day Shivamogga district, Akkamahadevi showed signs of her intense devotion to Shiva from childhood. When she was forced into marriage with a local king named Kaushika, she agreed only on the condition that he would never interfere with her devotion. When he broke that promise, she left the palace, the jewels, and the comforts of royal life behind — walking freely as a wandering saint.

Her poetry — her Vachanas — are among the most passionate, beautiful, and subversive in the Kannada language. She called Shiva her "Channa Mallikarjuna" — her white jasmine lord — and her verses speak of love so intense that earthly desires become meaningless.

In one famous Vachana, she writes: "Like a silkworm weaving her house with love from her marrow, and dying in her body's threads, her love would make me weave the thread of my own life and die. Let there be no thought, no word, no deed, except for you, my Channa Mallikarjuna."

She eventually made her way to the Anubhava Mantapa in Kalyana, where she had a celebrated debate with Allama Prabhu — the philosopher-saint who led the gathering. So impressed were the Sharanas with her wisdom and devotion that she was fully accepted into their circle.

She later retreated to the sacred mountain Srisaila, where she is said to have attained enlightenment.

Akkamahadevi made her own rules in a society where women had very few. She chose God over comfort, poetry over silence, and freedom over safety. In Karnataka's spiritual history, she stands as a blazing star — unafraid, unbowed, singing.`,
    },
    {
        id: 10,
        title: 'Kuvempu — The People\'s Poet of Karnataka',
        category: 'Literature',
        era: '1904–1994 AD',
        duration: '9 min',
        emoji: '✍️',
        color: '#00e5ff',
        author: 'Karnataka Literature',
        text: `Every school child in Karnataka learns his poem "Baro Neede" — "Come, Come Here." Every Kannadiga knows his Rashtriya Kavithey: "Nada Geetha" — the state anthem of Karnataka. His name is Kuppali Venkatappa Puttappa, and he is known to the world as Kuvempu.

Born on December 29, 1904, in Kuppali village in Shivamogga district, Kuvempu grew up in the lush forests and mountains of the Malnad region. That landscape — the Sahyadri hills, the Bhadra and Tunga rivers, the mist-covered coffee estates — shaped his imagination forever.

His masterpiece is "Ramayana Darshanam" — an epic retelling of the Ramayana in Kannada, for which he received the Jnanpith Award in 1968, the highest literary honor in India. But what makes Kuvempu's Ramayana different is his deeply humanistic interpretation: he sees all the characters — even Ravana — through eyes of compassion rather than judgment.

His novel "Malegalalli Madumagalu" (The Bride of the Western Ghats) is considered one of the greatest Kannada novels ever written, capturing the life of the Malnad region with extraordinary authenticity and beauty.

Kuvempu was also a passionate philosopher. He coined the concept of "Vishwa Manava" — Universal Human — which argued that all human beings, regardless of religion, caste, or nationality, share a common humanity. He was fiercely opposed to caste discrimination, religious fundamentalism, and anything that divided people from their innate dignity.

He said: "Do not bow before anything human. Bow only before God. And if you can, find God in every human being, and bow before that."

He became Vice Chancellor of Mysore University and transformed it into one of the premier educational institutions of south India. He was awarded the Padma Vibhushan, Jnanpith Award, and the title of "Rashtrakavi" — National Poet of Karnataka.

He died in 1994 at the age of 89, having given Karnataka a body of literature that continues to shape how Kannadigas understand themselves, their land, and their humanity.

When you drive through the coffee hills of Chikkamagaluru or Shivamogga, you drive through the landscape that made Kuvempu. Listen to the rain on the leaves. That sound is in his poetry.`,
    },
];

const CATEGORIES = ['All', 'History', 'Philosophy', 'Culture', 'Literature'];

/* ─── Waveform animation bars ─────────────────────────────── */
const Waveform = ({ playing, color }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '3px', height: '36px' }}>
        {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} style={{
                width: '4px',
                borderRadius: '99px',
                background: color || '#00ff88',
                height: playing ? `${10 + Math.random() * 22}px` : '6px',
                animation: playing ? `wave ${0.5 + i * 0.1}s ease-in-out infinite alternate` : 'none',
                transition: 'height 0.2s ease',
            }} />
        ))}
        <style>{`@keyframes wave { from { transform: scaleY(0.4); } to { transform: scaleY(1.2); } }`}</style>
    </div>
);

/* ─── Main Component ────────────────────────────────────────── */
const StoryDrive = () => {
    const { sidebarCollapsed, addNotification, storyLang, setStoryLang } = useStore();
    const sideW = sidebarCollapsed ? 68 : 260;
    usePageBackground('stories');

    const [selectedStory, setSelectedStory] = useState(null);
    const [playing, setPlaying] = useState(false);
    const [paused, setPaused] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentWord, setCurrentWord] = useState(0);
    const [totalWords, setTotalWords] = useState(0);
    const [speed, setSpeed] = useState(1);
    const [driverMode, setDriverMode] = useState(false);
    const [category, setCategory] = useState('All');
    const [search, setSearch] = useState('');
    const [voice, setVoice] = useState(null);
    const [voices, setVoices] = useState([]);
    const [showVoicePicker, setShowVoicePicker] = useState(false);
    const [lang, setLang] = useState(storyLang); // initialise from global store

    /* Helper: get story text/title in active language */
    const storyText  = (s) => lang === 'kn' && KANNADA_STORIES[s.id] ? KANNADA_STORIES[s.id].text  : s.text;
    const storyTitle = (s) => lang === 'kn' && KANNADA_STORIES[s.id] ? KANNADA_STORIES[s.id].title : s.title;
    const utterRef = useRef(null);
    const progressRef = useRef(null);
    const voicePickerRef = useRef(null);

    /* Close voice picker on outside click */
    useEffect(() => {
        const handler = (e) => { if (voicePickerRef.current && !voicePickerRef.current.contains(e.target)) setShowVoicePicker(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    /* Load TTS voices */
    useEffect(() => {
        const load = () => {
            const v = window.speechSynthesis.getVoices();
            if (v.length === 0) return; // not ready yet
            setVoices(v);
            // Prefer Kannada voice first, then Indian English, then any English, then first available
            const kannada = v.find(x => x.lang.startsWith('kn'));
            const indianEn = v.find(x => x.lang === 'en-IN');
            const anyEn = v.find(x => x.lang.startsWith('en'));
            setVoice(prev => prev || kannada || indianEn || anyEn || v[0]);
        };
        load();
        window.speechSynthesis.addEventListener('voiceschanged', load);
        return () => {
            window.speechSynthesis.removeEventListener('voiceschanged', load);
            window.speechSynthesis.cancel();
        };
    }, []);

    /* Switch language — auto-pick kn voice when switching to Kannada */
    const switchLang = (newLang) => {
        setLang(newLang);
        setStoryLang(newLang); // persist to global store (syncs with Settings)
        if (newLang === 'kn') {
            const allVoices = window.speechSynthesis.getVoices();
            const knVoices = allVoices.filter(v => v.lang.startsWith('kn'));
            const knVoice  = knVoices[0];

            if (knVoice) {
                setVoice(knVoice);
                addNotification({
                    icon: '✅',
                    title: 'Kannada Voice Found!',
                    message: `Using: ${knVoice.name} (${knVoice.lang})`,
                });
            } else {
                // Show all available voices for debugging
                const allLangs = [...new Set(allVoices.map(v => v.lang))].join(', ');
                addNotification({
                    icon: '❌',
                    title: 'No Kannada Voice in Browser',
                    message: `Browser has these languages: ${allLangs || 'none'}. Open Voice Picker (🎙️) to see all voices.`,
                });
            }
        } else {
            const enVoice = voices.find(v => v.lang === 'en-IN') || voices.find(v => v.lang.startsWith('en'));
            if (enVoice) setVoice(enVoice);
        }
        // Restart playback in new language
        if ((playing || paused) && selectedStory) {
            window.speechSynthesis.cancel();
            setTimeout(() => speak(selectedStory), 150);
        }
    };

    /* Select a voice and restart if playing */
    const handleVoiceSelect = (v) => {
        setVoice(v);
        setShowVoicePicker(false);
        if ((playing || paused) && selectedStory) {
            window.speechSynthesis.cancel();
            setTimeout(() => speak(selectedStory), 100);
        }
    };

    /* Group voices by language for display */
    const groupedVoices = voices.reduce((acc, v) => {
        const vlang = v.lang || 'Other';
        if (!acc[vlang]) acc[vlang] = [];
        acc[vlang].push(v);
        return acc;
    }, {});
    // Priority langs first
    const PRIORITY = ['kn-IN', 'en-IN', 'hi-IN', 'en-US', 'en-GB', 'ta-IN', 'te-IN', 'ml-IN'];
    const sortedLangs = [
        ...PRIORITY.filter(l => groupedVoices[l]),
        ...Object.keys(groupedVoices).filter(l => !PRIORITY.includes(l)).sort(),
    ];
    const LANG_LABELS = { 'kn-IN': '🇮🇳 Kannada', 'en-IN': '🇮🇳 English (India)', 'hi-IN': '🇮🇳 Hindi', 'en-US': '🇺🇸 English (US)', 'en-GB': '🇬🇧 English (UK)', 'ta-IN': '🇮🇳 Tamil', 'te-IN': '🇮🇳 Telugu', 'ml-IN': '🇮🇳 Malayalam' };

    /* Clean up on unmount */
    useEffect(() => () => { window.speechSynthesis.cancel(); clearInterval(progressRef.current); }, []);

    const stopPlaying = useCallback(() => {
        window.speechSynthesis.cancel();
        clearInterval(progressRef.current);
        setPlaying(false);
        setPaused(false);
        setProgress(0);
        setCurrentWord(0);
    }, []);

    const speak = useCallback((story) => {
        if (!window.speechSynthesis) {
            addNotification({ icon: '❌', title: 'Not Supported', message: 'Text-to-Speech is not supported in this browser.' });
            return;
        }
        window.speechSynthesis.cancel();
        clearInterval(progressRef.current);

        const activeText = storyText(story);
        const words = activeText.trim().split(/\s+/);
        const total = words.length;
        setTotalWords(total);
        setCurrentWord(0);
        setProgress(0);

        const utter = new SpeechSynthesisUtterance(activeText);

        // Always set lang on the utterance so the browser knows which voice to use
        if (lang === 'kn') {
            utter.lang = 'kn-IN';
            // At speak-time find the best Kannada voice
            const knVoice = voices.find(v => v.lang.startsWith('kn')) ||
                            voices.find(v => v.lang === 'hi-IN'); // Hindi as last resort for Indian script
            if (knVoice) {
                utter.voice = knVoice;
            } else if (voice) {
                utter.voice = voice;
                // Warn the user only once
                addNotification({
                    icon: '⚠️',
                    title: 'No Kannada Voice Found',
                    message: 'Install a Kannada voice: Windows Settings → Time & Language → Speech → Add voices → Kannada. Using English voice for now.',
                });
            }
        } else {
            utter.lang = 'en-IN';
            if (voice) utter.voice = voice;
        }

        utter.rate = speed;
        utter.pitch = 1.05;
        utter.volume = 1;

        let wordCount = 0;
        utter.onboundary = (e) => {
            if (e.name === 'word') {
                wordCount++;
                setCurrentWord(wordCount);
                setProgress(Math.min(100, Math.round((wordCount / total) * 100)));
            }
        };
        utter.onend = () => {
            setPlaying(false);
            setPaused(false);
            setProgress(100);
            addNotification({ icon: '📖', title: 'Story Complete', message: `"${story.title}" finished.` });
        };
        utter.onerror = () => {
            setPlaying(false);
            setPaused(false);
        };

        utterRef.current = utter;
        window.speechSynthesis.speak(utter);
        setPlaying(true);
        setPaused(false);
    }, [voice, speed, addNotification]);

    const handlePlay = (story) => {
        if (selectedStory?.id !== story.id) {
            setSelectedStory(story);
            speak(story);
        } else if (paused) {
            window.speechSynthesis.resume();
            setPlaying(true);
            setPaused(false);
        } else if (playing) {
            window.speechSynthesis.pause();
            setPlaying(false);
            setPaused(true);
        } else {
            speak(story);
        }
    };

    const handleStop = () => {
        stopPlaying();
    };

    const changeSpeed = (s) => {
        setSpeed(s);
        if (playing || paused) {
            const story = selectedStory;
            window.speechSynthesis.cancel();
            setTimeout(() => speak(story), 100);
        }
    };

    const filtered = KARNATAKA_STORIES.filter(s =>
        (category === 'All' || s.category === category) &&
        (s.title.toLowerCase().includes(search.toLowerCase()) || s.category.toLowerCase().includes(search.toLowerCase()))
    );

    /* ── DRIVER MODE ─────────────────────────────────────────── */
    if (driverMode && selectedStory) {
        const st = selectedStory;
        return (
            <div style={{
                position: 'fixed', inset: 0, background: '#050510',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                zIndex: 9999, fontFamily: "'Inter', sans-serif",
            }}>
                {/* Exit driver mode */}
                <button onClick={() => setDriverMode(false)} style={{
                    position: 'absolute', top: '20px', right: '20px',
                    padding: '10px 20px', background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px',
                    color: '#fff', cursor: 'pointer', fontSize: '14px', fontFamily: 'inherit',
                }}>✕ Exit Driver Mode</button>

                {/* Story info */}
                <div style={{ fontSize: '64px', marginBottom: '16px' }}>{st.emoji}</div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#fff', textAlign: 'center', maxWidth: '600px', lineHeight: 1.3, marginBottom: '8px' }}>{st.title}</div>
                <div style={{ fontSize: '16px', color: st.color, fontWeight: 600, marginBottom: '32px' }}>{st.category} · {st.era}</div>

                {/* Waveform */}
                <div style={{ marginBottom: '32px', transform: 'scale(2)', transformOrigin: 'center' }}>
                    <Waveform playing={playing} color={st.color} />
                </div>

                {/* Progress */}
                <div style={{ width: '480px', marginBottom: '32px' }}>
                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${progress}%`, background: `linear-gradient(90deg, ${st.color}, ${st.color}88)`, borderRadius: '99px', transition: 'width 0.5s ease' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
                        <span>{currentWord} words</span>
                        <span>{progress}%</span>
                        <span>{totalWords} words total</span>
                    </div>
                </div>

                {/* Big controls */}
                <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
                    <button onClick={handleStop} style={bigBtn('#ff3366')}>⏹ Stop</button>
                    <button onClick={() => handlePlay(st)} style={bigBtn(playing ? '#ffaa00' : st.color, 'large')}>
                        {playing ? '⏸ Pause' : '▶ Play'}
                    </button>
                    {[0.75, 1, 1.25, 1.5].map(s => (
                        <button key={s} onClick={() => changeSpeed(s)} style={{
                            padding: '10px 18px', borderRadius: '10px', cursor: 'pointer',
                            background: speed === s ? `${st.color}22` : 'rgba(255,255,255,0.06)',
                            border: `1px solid ${speed === s ? st.color : 'rgba(255,255,255,0.1)'}`,
                            color: speed === s ? st.color : 'rgba(255,255,255,0.5)',
                            fontSize: '14px', fontFamily: 'inherit', fontWeight: 700,
                        }}>{s}x</button>
                    ))}
                </div>
            </div>
        );
    }

    /* ── NORMAL MODE ─────────────────────────────────────────── */
    return (
        <div className="app-layout">
            <Sidebar />
            <div className="main-content" style={{ marginLeft: `${sideW}px`, transition: 'margin-left 0.3s ease' }}>
                <Topbar title="📚 Story Drive" subtitle="Listen to Karnataka's greatest stories while you drive" />
                <div style={{ padding: '88px 24px 24px' }} className="page-enter">

                    {/* Header banner */}
                    <div className="glass-card" style={{
                        padding: '24px 32px', marginBottom: '24px',
                        background: 'linear-gradient(135deg, rgba(255,170,0,0.08), rgba(156,107,255,0.08))',
                        borderColor: 'rgba(255,170,0,0.2)',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    }}>
                        <div>
                            <div style={{ fontSize: '22px', fontWeight: 800, color: '#fff', marginBottom: '6px' }}>
                                🎧 Karnataka Story Drive
                            </div>
                            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)', maxWidth: '560px' }}>
                                Listen to the rich history, philosophy, and culture of Karnataka while you drive safely.
                                Tap any story to start — your browser reads it aloud using Text-to-Speech.
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', flexShrink: 0 }}>
                            {selectedStory && (playing || paused) && (
                                <button onClick={() => setDriverMode(true)} style={{
                                    padding: '12px 22px', background: 'linear-gradient(135deg,#ffaa00,#ff8800)',
                                    border: 'none', borderRadius: '12px', cursor: 'pointer',
                                    color: '#000', fontFamily: 'inherit', fontSize: '14px', fontWeight: 800,
                                    display: 'flex', alignItems: 'center', gap: '8px',
                                }}>🚗 Driver Mode</button>
                            )}
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '28px', fontWeight: 900, color: '#ffaa00' }}>{KARNATAKA_STORIES.length}</div>
                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>Karnataka Stories</div>
                            </div>
                        </div>
                    </div>

                    {/* Active Player */}
                    {selectedStory && (
                        <div className="glass-card" style={{
                            padding: '20px 24px', marginBottom: '24px',
                            borderColor: `${selectedStory.color}40`,
                            borderLeft: `4px solid ${selectedStory.color}`,
                            display: 'flex', gap: '20px', alignItems: 'center',
                        }}>
                            <div style={{ fontSize: '36px' }}>{selectedStory.emoji}</div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px', marginBottom: '2px' }}>
                                    {storyTitle(selectedStory)}
                                </div>
                                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', marginBottom: '10px' }}>
                                    {selectedStory.category} · {selectedStory.era} · {selectedStory.duration}
                                    {lang === 'kn' && <span style={{ marginLeft: 8, color: '#ffaa00', fontWeight: 700 }}>· ಕನ್ನಡ</span>}
                                </div>
                                <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
                                    <div style={{
                                        height: '100%', width: `${progress}%`,
                                        background: `linear-gradient(90deg, ${selectedStory.color}, ${selectedStory.color}88)`,
                                        borderRadius: '99px', transition: 'width 0.4s ease',
                                    }} />
                                </div>
                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginTop: '4px' }}>
                                    {currentWord} / {totalWords} words · {progress}% complete
                                </div>
                            </div>

                            <Waveform playing={playing} color={selectedStory.color} />

                            {/* Playback controls */}
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexShrink: 0 }}>
                                {/* Speed */}
                                <div style={{ display: 'flex', gap: '4px' }}>
                                    {[0.75, 1, 1.25, 1.5].map(s => (
                                        <button key={s} onClick={() => changeSpeed(s)} style={{
                                            padding: '5px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontFamily: 'inherit', fontWeight: 700,
                                            background: speed === s ? `${selectedStory.color}22` : 'rgba(255,255,255,0.05)',
                                            border: `1px solid ${speed === s ? selectedStory.color : 'rgba(255,255,255,0.08)'}`,
                                            color: speed === s ? selectedStory.color : 'rgba(255,255,255,0.4)',
                                        }}>{s}x</button>
                                    ))}
                                </div>
                                {/* Play/Pause */}
                                <button onClick={() => handlePlay(selectedStory)} style={{
                                    width: '44px', height: '44px', borderRadius: '50%', border: 'none',
                                    background: playing ? '#ffaa00' : selectedStory.color,
                                    cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    boxShadow: `0 0 18px ${selectedStory.color}50`,
                                }}>
                                    {playing ? '⏸' : '▶'}
                                </button>
                                {/* Stop */}
                                <button onClick={handleStop} style={{
                                    width: '44px', height: '44px', borderRadius: '50%',
                                    background: 'rgba(255,51,102,0.12)', border: '1px solid rgba(255,51,102,0.25)',
                                    cursor: 'pointer', fontSize: '16px', color: '#ff3366',
                                }}>⏹</button>
                            </div>
                        </div>
                    )}

                    {/* Search + Category filter + Lang toggle + Voice Picker */}
                    <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center', flexWrap: 'wrap' }}>

                        {/* 🇮🇳 Language toggle */}
                        <div style={{ display: 'flex', borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)', flexShrink: 0 }}>
                            {[{ code: 'en', label: '🇬🇧 English' }, { code: 'kn', label: '🇮🇳 ಕನ್ನಡ' }].map(l => (
                                <button key={l.code} onClick={() => switchLang(l.code)} style={{
                                    padding: '8px 16px', border: 'none', cursor: 'pointer',
                                    background: lang === l.code ? 'rgba(255,170,0,0.25)' : 'rgba(255,255,255,0.04)',
                                    color: lang === l.code ? '#ffaa00' : 'rgba(255,255,255,0.5)',
                                    fontSize: '12px', fontFamily: 'inherit', fontWeight: 700,
                                    borderRight: l.code === 'en' ? '1px solid rgba(255,255,255,0.12)' : 'none',
                                    transition: 'all 0.15s',
                                }}>{l.label}</button>
                            ))}
                        </div>
                        <input
                            value={search} onChange={e => setSearch(e.target.value)}
                            placeholder="Search stories..."
                            style={{
                                flex: 1, minWidth: '160px', padding: '10px 16px', background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
                                color: '#fff', fontSize: '13px', fontFamily: 'inherit', outline: 'none',
                            }}
                        />
                        {CATEGORIES.map(c => (
                            <button key={c} onClick={() => setCategory(c)} style={{
                                padding: '8px 16px', borderRadius: '10px', cursor: 'pointer',
                                background: category === c ? 'rgba(255,170,0,0.15)' : 'rgba(255,255,255,0.04)',
                                border: `1px solid ${category === c ? 'rgba(255,170,0,0.4)' : 'rgba(255,255,255,0.08)'}`,
                                color: category === c ? '#ffaa00' : 'rgba(255,255,255,0.5)',
                                fontSize: '12px', fontFamily: 'inherit', fontWeight: 600, transition: 'all 0.15s',
                            }}>{c}</button>
                        ))}

                        {/* 🎙️ Voice Picker */}
                        <div ref={voicePickerRef} style={{ position: 'relative' }}>
                            <button onClick={() => setShowVoicePicker(p => !p)} style={{
                                padding: '8px 16px', borderRadius: '10px', cursor: 'pointer',
                                background: showVoicePicker ? 'rgba(0,229,255,0.15)' : 'rgba(255,255,255,0.05)',
                                border: `1px solid ${showVoicePicker ? 'rgba(0,229,255,0.4)' : 'rgba(255,255,255,0.1)'}`,
                                color: showVoicePicker ? '#00e5ff' : 'rgba(255,255,255,0.6)',
                                fontSize: '12px', fontFamily: 'inherit', fontWeight: 600,
                                display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap',
                            }}>
                                🎙️ {voice ? voice.name.split(' ')[0] + (voice.lang ? ` (${voice.lang})` : '') : 'Voice'}
                                <span style={{ opacity: 0.5 }}>{showVoicePicker ? '▲' : '▼'}</span>
                            </button>

                            {showVoicePicker && (
                                <div style={{
                                    position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                                    width: '320px', maxHeight: '380px', overflowY: 'auto',
                                    background: 'rgba(12,12,28,0.98)', backdropFilter: 'blur(20px)',
                                    border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px',
                                    zIndex: 500, padding: '8px',
                                    boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
                                }}>
                                    <div style={{ padding: '8px 12px 6px', fontSize: '11px', color: 'rgba(255,255,255,0.35)', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                                        Choose Voice
                                    </div>
                                    {voices.length === 0 && (
                                        <div style={{ padding: '16px 12px', color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>
                                            No voices found. Try Chrome or Edge browser.
                                        </div>
                                    )}
                                    {sortedLangs.map(lang => (
                                        <div key={lang}>
                                            <div style={{ padding: '6px 12px 4px', fontSize: '10px', color: 'rgba(255,255,255,0.3)', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                                                {LANG_LABELS[lang] || lang}
                                            </div>
                                            {groupedVoices[lang].map(v => {
                                                const isSelected = voice?.name === v.name;
                                                return (
                                                    <div key={v.name} onClick={() => handleVoiceSelect(v)} style={{
                                                        padding: '8px 12px', borderRadius: '8px', cursor: 'pointer',
                                                        background: isSelected ? 'rgba(0,229,255,0.12)' : 'transparent',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                                        transition: 'background 0.12s',
                                                    }}
                                                        onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                                                        onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                                                    >
                                                        <div>
                                                            <div style={{ fontSize: '12px', color: isSelected ? '#00e5ff' : '#fff', fontWeight: isSelected ? 700 : 400 }}>
                                                                {v.name}
                                                            </div>
                                                            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)' }}>
                                                                {v.lang}{v.localService ? ' · Local' : ' · Online'}
                                                            </div>
                                                        </div>
                                                        {isSelected && <span style={{ color: '#00e5ff', fontSize: '14px' }}>✓</span>}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Story Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
                        {filtered.map(story => {
                            const isActive = selectedStory?.id === story.id;
                            const isPlaying = isActive && playing;
                            return (
                                <div key={story.id} className="glass-card"
                                    style={{
                                        padding: '20px', cursor: 'pointer',
                                        borderColor: isActive ? `${story.color}50` : 'rgba(255,255,255,0.08)',
                                        borderLeft: isActive ? `4px solid ${story.color}` : '4px solid transparent',
                                        transition: 'all 0.2s ease',
                                        position: 'relative', overflow: 'hidden',
                                    }}
                                    onClick={() => handlePlay(story)}
                                >
                                    {/* Background glow when active */}
                                    {isActive && (
                                        <div style={{
                                            position: 'absolute', inset: 0,
                                            background: `radial-gradient(circle at 20% 50%, ${story.color}08, transparent 60%)`,
                                            pointerEvents: 'none',
                                        }} />
                                    )}

                                    <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', position: 'relative' }}>
                                        {/* Emoji + play indicator */}
                                        <div style={{
                                            width: '52px', height: '52px', borderRadius: '14px', flexShrink: 0,
                                            background: `${story.color}15`,
                                            border: `1px solid ${story.color}30`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: '24px', position: 'relative',
                                        }}>
                                            {story.emoji}
                                            {isPlaying && (
                                                <div style={{
                                                    position: 'absolute', inset: 0, borderRadius: '14px',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    background: `${story.color}20`,
                                                }}>
                                                    <Waveform playing={true} color={story.color} />
                                                </div>
                                            )}
                                        </div>

                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                                                <span style={{
                                                    padding: '2px 8px', borderRadius: '99px', fontSize: '10px', fontWeight: 700,
                                                    background: `${story.color}18`, color: story.color,
                                                }}>{story.category}</span>
                                                <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>{story.era}</span>
                                            </div>
                                            <div style={{ fontWeight: 700, color: '#fff', fontSize: '14px', lineHeight: 1.3, marginBottom: '6px' }}>
                                                {storyTitle(story)}
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>
                                                    🕒 {story.duration} · {story.author}
                                                </span>
                                                <div style={{
                                                    width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
                                                    background: isPlaying ? '#ffaa00' : isActive && paused ? `${story.color}50` : `${story.color}22`,
                                                    border: `1px solid ${story.color}50`,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    fontSize: '12px',
                                                }}>
                                                    {isPlaying ? '⏸' : isActive && paused ? '▶' : '▶'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Progress bar for active story */}
                                    {isActive && (
                                        <div style={{ marginTop: '12px', height: '3px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
                                            <div style={{
                                                height: '100%', width: `${progress}%`,
                                                background: story.color, borderRadius: '99px', transition: 'width 0.4s ease',
                                            }} />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* TTS Notice */}
                    <div style={{
                        marginTop: '24px', padding: '14px 20px',
                        background: 'rgba(0,180,255,0.06)', border: '1px solid rgba(0,180,255,0.15)',
                        borderRadius: '10px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.7,
                    }}>
                        🎙️ <strong style={{ color: 'rgba(255,255,255,0.7)' }}>Powered by Web Speech API</strong> — Works offline, no account needed.
                        Automatically picks <strong style={{ color: '#ffaa00' }}>ಕನ್ನಡ (Kannada)</strong> voice if available on your device.
                        For best results use <strong style={{ color: '#00b4ff' }}>Chrome or Edge</strong>.
                        &nbsp;|&nbsp; 🚗 <strong style={{ color: 'rgba(255,255,255,0.7)' }}>Driver Mode</strong> shows large controls for safe listening while driving.
                    </div>
                </div>
            </div>
        </div>
    );
};

function bigBtn(color, size = 'normal') {
    return {
        padding: size === 'large' ? '18px 40px' : '14px 28px',
        fontSize: size === 'large' ? '20px' : '16px',
        background: `${color}22`,
        border: `2px solid ${color}`,
        borderRadius: '14px',
        cursor: 'pointer',
        color,
        fontFamily: 'inherit',
        fontWeight: 800,
        transition: 'all 0.15s',
    };
}

export default StoryDrive;
