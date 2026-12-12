// Lojas físicas. Ainda sem dados reais: acrescente aqui cada loja (várias são suportadas).
// Não inventar moradas, telefones nem fotografias.
export interface Store {
  id: string;
  name: string;
  location: string;
  address: string;
  /** Um ou mais telefones. */
  phones?: string[];
  /** URL da fotografia da loja. */
  photoUrl?: string;
  /** Link de direções; se vazio, usa-se uma pesquisa no Google Maps pela morada. */
  mapsUrl?: string;
}

// Dados fornecidos pela loja (cartão "Visite uma loja"). Fotografias: acrescentar em photoUrl.
export const STORES: Store[] = [
  {
    id: "camama",
    name: "NOSSO LAR · Camama",
    location: "Camama",
    address: "Estrada Principal da Camama 1\nFrente ao Multicenter",
    phones: ["+244 929 819 770"],
        photoUrl: "/camama.jpg", // <--- adicione aqui
     mapsUrl: "https://maps.app.goo.gl/hbA8drs9dK3cxwXh9",

  },
  {
    id: "zango",
    name: "NOSSO LAR · Zango",
    location: "Zango 0",
    address: "Zango 0, dentro do Parque do Alimenta Angola",
    phones: ["+244 929 836 105"],

           mapsUrl: "https://maps.app.goo.gl/j4ErRWJvRta4Vzjy7",

        photoUrl: "/zango.jfif", // <--- adicione aqui

    
  },
];
