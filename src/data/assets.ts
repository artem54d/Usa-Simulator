import type { MediaDomain } from '../types/game';

export interface MediaAsset {
  src: string;
  alt: string;
  caption: string;
  fallbackClass: string;
}

export const MEDIA_ASSETS: Record<MediaDomain, MediaAsset> = {
  hero: {
    src: '/src/assets/images/oval_office_hero_1797016993523.jpg',
    alt: 'Интерьер Овального кабинета Белого дома в утреннем солнечном свете',
    caption: 'Вашингтон, округ Колумбия · Резиденция президента · Утренний доклад',
    fallbackClass: 'from-[#232B38] via-[#2F3947] to-[#1A202B]',
  },
  economy: {
    src: '/src/assets/images/briefing_economy_1797016994141.jpg',
    alt: 'Колоннада финансового квартала в Нью-Йорке на рассвете',
    caption: 'Финансовый квартал, Нью-Йорк · Сводка Министерства финансов',
    fallbackClass: 'from-[#2A3038] via-[#3B424C] to-[#1E232A]',
  },
  capitol: {
    src: '/src/assets/images/briefing_capitol_1797016995508.jpg',
    alt: 'Здание Капитолия США в утреннем тумане',
    caption: 'Капитолийский холм, Вашингтон · Доклад администрации',
    fallbackClass: 'from-[#2B3544] via-[#3E4B5E] to-[#1D2530]',
  },
  diplomacy: {
    src: '/src/assets/images/briefing_diplomacy_1797016995379.jpg',
    alt: 'Зал международных дипломатических переговоров',
    caption: 'Государственный департамент · Дипломатическая депеша',
    fallbackClass: 'from-[#2D2A26] via-[#3F3A34] to-[#1F1C19]',
  },
  security: {
    src: '/src/assets/images/briefing_security_1797016995686.jpg',
    alt: 'Эсминец военно-морских сил США в туманных водах океана',
    caption: 'Ситуационная комната · Оперативная сводка',
    fallbackClass: 'from-[#182536] via-[#24374F] to-[#101925]',
  },
  campaign: {
    src: '/src/assets/images/briefing_campaign_1797016998395.jpg',
    alt: 'Деревянная трибуна в зале пресс-брифингов Белого дома',
    caption: 'Зал выступлений, Белый дом · Пресс-служба президента',
    fallbackClass: 'from-[#1D2A3F] via-[#2A3B56] to-[#141D2C]',
  },
};
