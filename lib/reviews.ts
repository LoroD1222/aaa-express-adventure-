import { asset, safariBookings, stories, tripadvisor } from "./site";

export const reviewCategories = ["Safaris", "Kilimanjaro", "Cultural", "Zanzibar", "Families", "Couples"] as const;
export type ReviewCategory = (typeof reviewCategories)[number];

type PublishedReview = {
  author: string;
  title: string;
  body: string;
  categories: ReviewCategory[];
  date: string;
  rating?: 5;
  source?: { name: string; href: string };
  photo?: { src: string; height: number };
};

export const tripadvisorReviews = { name: "Tripadvisor", href: tripadvisor };
export const writeTripadvisorReview =
  "https://www.tripadvisor.com/UserReviewEdit-g297913-d7146000-AAA_Express_Adventure-Arusha_Arusha_Region.html";

// Photos illustrate trip types. They do not identify the reviewers.
export const publishedReviews: PublishedReview[] = [
  {
    author: "Rehema",
    title: "A safari with friendly, professional service",
    body: "Rehema describes a well-organised booking process and a friendly guide, and felt the safari offered good value.",
    categories: ["Safaris"],
    date: "2026-07-03",
    rating: 5,
    source: { name: "SafariBookings", href: safariBookings },
    photo: { src: asset("95:1007", "imgHeroImage"), height: 260 },
  },
  {
    ...stories[3],
    author: "Sarah A",
    categories: ["Cultural", "Couples", "Safaris"],
    date: "2026-03-31",
  },
  {
    ...stories[2],
    categories: ["Safaris"],
    date: "2022-07-04",
    photo: { src: asset("95:1160", "imgGuestPhoto5"), height: 220 },
  },
  {
    ...stories[0],
    author: "Shuang S",
    body: "Shuang reached Kilimanjaro’s summit with encouragement from the guides, then spent four days on safari with mid-range accommodation.",
    categories: ["Kilimanjaro", "Safaris"],
    date: "2024-08-23",
    photo: { src: asset("95:1160", "imgGuestPhoto1"), height: 300 },
  },
  {
    ...stories[4],
    categories: ["Safaris", "Families"],
    date: "2026-02-20",
    photo: { src: asset("95:1160", "imgGuestPhoto3"), height: 220 },
  },
  {
    ...stories[1],
    categories: ["Kilimanjaro", "Safaris"],
    date: "2022-09-30",
  },
  {
    author: "Monica S",
    title: "Wildlife and local culture on a family safari",
    body: "Monica credits guide Julius with helping the family learn about animals, plants and Maasai culture, and remembers the generous meals.",
    categories: ["Safaris", "Families"],
    date: "2025-08-03",
    photo: { src: asset("95:1160", "imgGuestPhoto2"), height: 240 },
  },
  {
    author: "Ludo",
    title: "Camping near the northern Serengeti migration",
    body: "On a camping safari, Ludo saw the wildebeest migration, learned about wildlife from the guide, and recalls hearing animals from the camp at night.",
    categories: ["Safaris"],
    date: "2020-10-10",
    photo: { src: asset("95:1160", "imgGuestPhoto4"), height: 220 },
  },
  {
    author: "Sarah M",
    title: "Walking and game drives around Ngorongoro",
    body: "A solo traveller describes combining guided hikes with a crater drive and a night outing in Lake Manyara.",
    categories: ["Safaris"],
    date: "2020-01-05",
  },
  {
    author: "Alessia",
    title: "Four days in the northern circuit",
    body: "Alessia recalls a trip through Lake Manyara, the Serengeti and Ngorongoro, including an overnight stay in a tented camp.",
    categories: ["Safaris"],
    date: "2018-10-04",
    rating: 5,
    source: {
      name: "SafariBookings",
      href: "https://www.safaribookings.com/tanzania/user-reviews/page/155",
    },
  },
];
