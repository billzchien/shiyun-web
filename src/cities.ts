/**
 * Short Chinese names for the clock's place label, keyed by the IANA zone's
 * last segment (America/New_York → New_York). Every name is held to FIVE
 * characters or fewer so it sits on the clock like the English ones. A zone
 * that is not listed falls back to 本地时间 rather than risk a long or odd
 * name.
 */
export const CITY_CN: Record<string, string> = {
  // East Asia
  Shanghai: '上海', Chongqing: '重庆', Harbin: '哈尔滨', Urumqi: '乌鲁木齐',
  Hong_Kong: '香港', Macau: '澳门', Taipei: '台北', Tokyo: '东京', Seoul: '首尔',
  Pyongyang: '平壤', Ulaanbaatar: '乌兰巴托',
  // Southeast Asia
  Singapore: '新加坡', Kuala_Lumpur: '吉隆坡', Bangkok: '曼谷', Jakarta: '雅加达',
  Manila: '马尼拉', Ho_Chi_Minh: '胡志明市', Saigon: '胡志明市', Hanoi: '河内',
  Phnom_Penh: '金边', Vientiane: '万象', Yangon: '仰光', Rangoon: '仰光',
  Brunei: '文莱', Makassar: '望加锡', Jayapura: '查亚普拉',
  // South & Central Asia
  Kolkata: '加尔各答', Calcutta: '加尔各答', Mumbai: '孟买', Delhi: '德里',
  Karachi: '卡拉奇', Dhaka: '达卡', Kathmandu: '加德满都', Colombo: '科伦坡',
  Thimphu: '廷布', Kabul: '喀布尔', Tashkent: '塔什干', Almaty: '阿拉木图',
  Bishkek: '比什凯克', Dushanbe: '杜尚别', Ashgabat: '阿什哈巴德', Maldives: '马尔代夫',
  // Middle East
  Dubai: '迪拜', Riyadh: '利雅得', Qatar: '多哈', Bahrain: '巴林', Kuwait: '科威特',
  Muscat: '马斯喀特', Tehran: '德黑兰', Baghdad: '巴格达', Jerusalem: '耶路撒冷',
  Tel_Aviv: '特拉维夫', Beirut: '贝鲁特', Amman: '安曼', Damascus: '大马士革',
  Baku: '巴库', Tbilisi: '第比利斯', Yerevan: '埃里温', Nicosia: '尼科西亚',
  // Europe
  London: '伦敦', Dublin: '都柏林', Lisbon: '里斯本', Madrid: '马德里',
  Paris: '巴黎', Brussels: '布鲁塞尔', Amsterdam: '阿姆斯特丹', Luxembourg: '卢森堡',
  Berlin: '柏林', Zurich: '苏黎世', Vienna: '维也纳', Rome: '罗马', Milan: '米兰',
  Monaco: '摩纳哥', Malta: '马耳他', Prague: '布拉格', Budapest: '布达佩斯',
  Warsaw: '华沙', Copenhagen: '哥本哈根', Stockholm: '斯德哥尔摩', Oslo: '奥斯陆',
  Helsinki: '赫尔辛基', Reykjavik: '雷克雅未克', Tallinn: '塔林', Riga: '里加',
  Vilnius: '维尔纽斯', Athens: '雅典', Istanbul: '伊斯坦布尔', Bucharest: '布加勒斯特',
  Sofia: '索非亚', Belgrade: '贝尔格莱德', Zagreb: '萨格勒布', Ljubljana: '卢布尔雅那',
  Sarajevo: '萨拉热窝', Skopje: '斯科普里', Tirane: '地拉那', 
  Kyiv: '基辅', Kiev: '基辅', Minsk: '明斯克', Chisinau: '基希讷乌', Moscow: '莫斯科',
  Samara: '萨马拉', Yekaterinburg: '叶卡捷琳堡', Novosibirsk: '新西伯利亚',
  Irkutsk: '伊尔库茨克', Vladivostok: '海参崴',
  Kaliningrad: '加里宁格勒', Gibraltar: '直布罗陀', Andorra: '安道尔',
  // Africa
  Cairo: '开罗', Casablanca: '卡萨布兰卡', Algiers: '阿尔及尔', Tunis: '突尼斯',
  Tripoli: '的黎波里', Lagos: '拉各斯', Accra: '阿克拉', Abidjan: '阿比让', Dakar: '达喀尔',
  Nairobi: '内罗毕', Addis_Ababa: '亚的斯', Kampala: '坎帕拉',
  Kinshasa: '金沙萨', Luanda: '罗安达', Johannesburg: '约翰内斯堡', Maputo: '马普托',
  Harare: '哈拉雷', Lusaka: '卢萨卡', Khartoum: '喀土穆', Mauritius: '毛里求斯',
  // North America
  New_York: '纽约', Detroit: '底特律', Toronto: '多伦多', Montreal: '蒙特利尔',
  Chicago: '芝加哥', Winnipeg: '温尼伯', Denver: '丹佛', Phoenix: '凤凰城',
  Edmonton: '埃德蒙顿', Los_Angeles: '洛杉矶', Vancouver: '温哥华', Anchorage: '安克雷奇',
  Halifax: '哈利法克斯', St_Johns: '圣约翰斯', Regina: '里贾纳', Boise: '博伊西',
  Indianapolis: '印第安纳', Louisville: '路易斯维尔', Honolulu: '檀香山',
  Mexico_City: '墨西哥城', Monterrey: '蒙特雷', Tijuana: '蒂华纳', Cancun: '坎昆',
  Puerto_Rico: '波多黎各', Havana: '哈瓦那', Jamaica: '牙买加', Panama: '巴拿马',
  Costa_Rica: '哥斯达黎加', Guatemala: '危地马拉', El_Salvador: '萨尔瓦多',
  Managua: '马那瓜', Santo_Domingo: '圣多明各',
  Nassau: '拿骚', Barbados: '巴巴多斯', Bermuda: '百慕大',
  // South America
  Sao_Paulo: '圣保罗', Buenos_Aires: '布宜诺斯', Santiago: '圣地亚哥', Lima: '利马',
  Bogota: '波哥大', Caracas: '加拉加斯', Montevideo: '蒙得维的亚', Asuncion: '亚松森',
  La_Paz: '拉巴斯', Guayaquil: '瓜亚基尔', Manaus: '马瑙斯', Fortaleza: '福塔莱萨',
  Recife: '累西腓', Bahia: '巴伊亚',
  // Oceania
  Sydney: '悉尼', Melbourne: '墨尔本', Brisbane: '布里斯班', Perth: '珀斯',
  Adelaide: '阿德莱德', Darwin: '达尔文', Hobart: '霍巴特', Auckland: '奥克兰',
  Fiji: '斐济', Guam: '关岛', Port_Moresby: '莫尔兹比港', Tahiti: '塔希提',
  Noumea: '努美阿', Tongatapu: '汤加', Apia: '阿皮亚',
  // Plain UTC
  UTC: '世界时', GMT: '格林尼治',
};

/** The ceiling: five characters, about the width of an English city on the
 *  clock. Every name above is held to it by hand (the long transliterations
 *  take their common short forms: 布宜诺斯, 海参崴, 亚的斯); this guard only
 *  keeps a future entry from breaking the layout. */
const MAX = 5;

export function cityCn(key: string): string {
  const name = CITY_CN[key];
  return name && name.length <= MAX ? name : '本地时间';
}
