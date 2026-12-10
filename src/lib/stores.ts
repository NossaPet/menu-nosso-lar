// Lojas físicas. Ainda sem dados reais: acrescente aqui cada loja (várias são suportadas).
// Não inventar moradas, telefones nem fotografias.
export interface Store {
  id: string;
  name: string;
  location: string;
  address: string;
  phone?: string;
  /** URL da fotografia da loja. */
  photoUrl?: string;
  /** Link de direções; se vazio, usa-se uma pesquisa no Google Maps pela morada. */
  mapsUrl?: string;
}

export const STORES: Store[] = [];
