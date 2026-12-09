// Concept product catalogue shared by the page (text, chips, swatches) and the 3D models (default colours).
// Everything here describes packaging concepts and OEM templates, not finished products or specifications.

const metal = (name, hex) => ({ name, hex, finish: 'metal' });
const solid = (name, hex) => ({ name, hex, finish: 'solid' });
const shade = (name, hex) => ({ name, hex });

const METALS = [metal('香檳金', '#bca27b'), metal('霧銀', '#b8bbbe'), metal('玫瑰金', '#c99b89'), solid('霧黑', '#3a3936')];
const CAPS = [solid('珍珠白', '#eeebe4'), solid('墨黑', '#2b2a28'), metal('香檳金', '#bca27b'), solid('鼠尾草', '#97a68f')];

export const COLLECTIONS = [
  { id: 'grace', label: 'GRACEROOT' },
  { id: 'niaier', label: 'Niaier' },
  { id: 'yanyu', label: 'YAN YU' },
  { id: 'oem', label: 'OEM 樣板' }
];

export const PRODUCTS = {
  grace: {
    collection: 'grace', brand: 'GRACEROOT', chip: '筆記本', icon: 'book',
    category: 'FAITH & LIFE · OBJECT CONCEPT', title: '把心意，寫進日常。',
    copy: '象牙白書封、布紋書脊與細緻金色十字，一冊承載記錄與祝福的筆記本。',
    form: '精裝筆記本', material: '織紋書封 · 金色細節', file: 'graceroot-journal-concept.glb',
    bodyLabel: '書封顏色', accentLabel: '書脊布料',
    body: [shade('象牙白', '#eee9dc'), shade('燕麥', '#e2d5be'), shade('鼠尾草', '#cbd3bf'), shade('霧粉', '#ead4cc')],
    accent: [solid('森林綠', '#2c4a3f'), solid('墨藍', '#2e3b4b'), solid('酒紅', '#5c2e34'), solid('炭灰', '#3b3b39')]
  },
  niaier: {
    collection: 'niaier', brand: 'Niaier', chip: '壓頭瓶', icon: 'bottle',
    category: 'PERSONAL CARE · PACKAGING CONCEPT', title: '溫柔，有了形狀。',
    copy: '圓潤瓶肩、霧面瓶身與細緻金屬頸圈，以安靜的線條呈現日常保養。',
    form: '壓頭瓶', material: '霧面瓶身 · 金屬頸圈', file: 'niaier-pump-bottle-concept.glb',
    bodyLabel: '瓶身顏色', accentLabel: '頸圈質感',
    body: [shade('柔霧粉膚', '#cda597'), shade('珍珠白', '#eee7df'), shade('鼠尾草', '#aebba4'), shade('薰衣草', '#c6b8ca'), shade('午夜黑', '#302c2c')],
    accent: METALS
  },
  'niaier-spray': {
    collection: 'niaier', brand: 'Niaier', chip: '噴霧瓶', icon: 'spray',
    category: 'PERSONAL CARE · MIST CONCEPT', title: '一陣清涼，隨身帶著。',
    copy: '細長透明瓶身與俐落噴頭，呼應身體涼感噴霧的輪廓。',
    form: '噴霧瓶', material: '透明瓶身 · 霧面噴頭', file: 'niaier-mist-spray-concept.glb',
    bodyLabel: '瓶身色調', accentLabel: '噴頭顏色',
    body: [shade('透明', '#f4f6f1'), shade('薄荷', '#cfe8da'), shade('霧粉', '#f0d6cd'), shade('煙灰', '#b9b7b1')],
    accent: [solid('墨黑', '#2b2a28'), solid('珍珠白', '#eeebe4'), metal('香檳金', '#bca27b'), solid('鼠尾草', '#8fa189')]
  },
  yanyu: {
    collection: 'yanyu', brand: 'YAN YU', chip: '玻璃罐', icon: 'jar',
    category: 'NEST & WELLNESS · PACKAGING CONCEPT', title: '珍重，每一份日常。',
    copy: '透亮厚壁玻璃、金屬瓶蓋與米白標籤，描繪光線穿透器物的層次。',
    form: '玻璃罐', material: '透明玻璃 · 細紋金屬蓋', file: 'yanyu-glass-jar-concept.glb',
    bodyLabel: '玻璃色調', accentLabel: '瓶蓋質感',
    body: [shade('透明', '#fffdf5'), shade('琥珀', '#e6c28c'), shade('霧綠', '#d2e4d4'), shade('霧粉', '#f3d9d3')],
    accent: METALS
  },
  'yanyu-mask': {
    collection: 'yanyu', brand: 'YAN YU', chip: '面膜袋', icon: 'sachet',
    category: 'NEST & BEAUTY · SACHET CONCEPT', title: '一片，一段安靜時光。',
    copy: '珠光單片包裝與燙印飛燕，呈現面膜的日常儀式感。',
    form: '面膜單片包裝', material: '珠光鋁箔 · 燙印', file: 'yanyu-mask-sachet-concept.glb',
    bodyLabel: '包裝顏色', accentLabel: '燙印顏色',
    body: [shade('象牙白', '#f1ead9'), shade('霧粉', '#ecd5cd'), shade('鼠尾草', '#d3dccb'), shade('墨綠', '#2f4a3f')],
    accent: [metal('香檳金', '#c2a361'), metal('玫瑰金', '#c99b89'), metal('霧銀', '#b8bbbe'), solid('墨黑', '#2b2a28')]
  },
  'oem-dropper': {
    collection: 'oem', brand: 'OEM 樣板', chip: '滴管瓶', icon: 'dropper',
    category: 'SKINCARE · DROPPER TEMPLATE', title: '精華液的經典容器。',
    copy: '玻璃滴管瓶搭配滴頭與金屬環，適合精華液與安瓶類劑型提案。',
    form: '滴管瓶', material: '玻璃瓶身 · 金屬環滴頭', file: 'oem-dropper-bottle-template.glb',
    bodyLabel: '玻璃色調', accentLabel: '金屬環質感',
    body: [shade('琥珀', '#9a6a36'), shade('透明', '#f6f5ef'), shade('墨綠', '#3e5c4b'), shade('鈷藍', '#33507e'), shade('霧白', '#e9e6df')],
    accent: METALS
  },
  'oem-cream': {
    collection: 'oem', brand: 'OEM 樣板', chip: '乳霜罐', icon: 'jar',
    category: 'SKINCARE · CREAM JAR TEMPLATE', title: '厚實手感的乳霜罐。',
    copy: '圓潤罐身搭配寬口旋蓋，適合乳霜、凝膠與霜狀面膜提案。',
    form: '乳霜罐', material: '亮面罐身 · 旋蓋', file: 'oem-cream-jar-template.glb',
    bodyLabel: '罐身顏色', accentLabel: '瓶蓋顏色',
    body: [shade('珍珠白', '#f0ece4'), shade('霧粉', '#e9cfc6'), shade('鼠尾草', '#b9c5b1'), shade('墨綠', '#2f4a3f'), shade('霧黑', '#33312f')],
    accent: [metal('香檳金', '#bca27b'), metal('霧銀', '#b8bbbe'), solid('珍珠白', '#eeebe4'), solid('墨黑', '#2b2a28')]
  },
  'oem-supplement': {
    collection: 'oem', brand: 'OEM 樣板', chip: '保健食品瓶', icon: 'capsule',
    category: 'WELLNESS · BOTTLE TEMPLATE', title: '日常補給，清楚好拿。',
    copy: '寬口瓶身與旋蓋，適合膠囊、錠劑等保健食品劑型提案。',
    form: '保健食品瓶', material: '霧面瓶身 · 旋蓋', file: 'oem-supplement-bottle-template.glb',
    bodyLabel: '瓶身顏色', accentLabel: '瓶蓋顏色',
    body: [shade('琥珀', '#7c4b24'), shade('珍珠白', '#f1eee8'), shade('墨綠', '#2f4a3f'), shade('霧黑', '#33312f')],
    accent: CAPS
  },
  'oem-tube': {
    collection: 'oem', brand: 'OEM 樣板', chip: '軟管', icon: 'tube',
    category: 'SKINCARE · TUBE TEMPLATE', title: '輕巧好擠的軟管。',
    copy: '軟管搭配掀蓋，適合洗面乳、凝膠與護手霜類劑型提案。',
    form: '軟管', material: '亮面管身 · 掀蓋', file: 'oem-squeeze-tube-template.glb',
    bodyLabel: '管身顏色', accentLabel: '管蓋顏色',
    body: [shade('珍珠白', '#f0ece4'), shade('霧粉', '#ecd3ca'), shade('鼠尾草', '#bccab5'), shade('薰衣草', '#cdc1d3'), shade('墨綠', '#2f4a3f')],
    accent: CAPS
  }
};

export const defaultColors = id => ({ body: PRODUCTS[id].body[0].hex, accent: PRODUCTS[id].accent[0] });
export const productsIn = collection => Object.keys(PRODUCTS).filter(id => PRODUCTS[id].collection === collection);
