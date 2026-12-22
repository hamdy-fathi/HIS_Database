// A radio button drawn as a tile (a doctor, a day, a time): the input covers the tile, so all of it
// can be pressed. Shared by the booking screens.
export const tileClasses =
  "relative rounded-[4px] border-2 border-field-line transition-colors has-checked:border-sign has-checked:bg-sign has-checked:text-on-sign has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-focus";

export const radioClasses =
  "absolute inset-0 size-full cursor-pointer appearance-none focus-visible:outline-none disabled:cursor-not-allowed";

export const legendClasses = "mb-3 font-display text-2xl font-bold";
