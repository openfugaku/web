/** What OpenFugaku adds to a camera, in the order the panel lists them. */
export type Feature = {
  name: string;
  text: string;
};

export const features: readonly Feature[] = [
  { name: "Clarity", text: "Local contrast, on cameras that never had it." },
  {
    name: "Film looks",
    text: "Defined once, fitted to each camera generation.",
  },
  {
    name: "Subject autofocus",
    text: "Wildlife, vehicles and people, with control over how firmly it holds.",
  },
  { name: "Focal", text: "One new menu, built around these features." },
];
