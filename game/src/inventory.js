// The inventory: what Wren carries, what is selected, and the two objects she
// arrives with. Items are plain objects: { id, name, blurb }.
export const ITEM_KEY = { id: 'key', name: 'Brass key', blurb: 'Heavy, salt-stained, warm from your pocket.' };
export const ITEM_NOTE = { id: 'note', name: "Keeper's note", blurb: 'Folded twice. Bram’s handwriting, in pencil.' };
export const ITEM_OILCAN = { id: 'oilcan', name: 'Oil can', blurb: 'Full of lamp oil. It sloshes when you walk.' };
export const ITEM_MATCHES = { id: 'matches', name: 'Matches', blurb: 'Bram’s matches, kept dry in a tin.' };

/** The inventory Wren arrives with: two objects, as the game opens. */
export function startingInventory() {
  return [ITEM_KEY, ITEM_NOTE];
}

export function createInventory() {
  return { items: startingInventory(), selected: null };
}

export function hasItem(inv, id) {
  return inv.items.some((item) => item.id === id);
}

export function addItem(inv, item) {
  if (!hasItem(inv, item.id)) inv.items.push(item);
}

export function removeItem(inv, id) {
  inv.items = inv.items.filter((item) => item.id !== id);
  if (inv.selected === id) inv.selected = null;
}

/** Clicking an inventory slot selects the item; clicking it again puts it away. */
export function toggleSelect(inv, id) {
  inv.selected = inv.selected === id ? null : id;
}
