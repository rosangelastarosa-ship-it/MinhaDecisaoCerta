/* AUTO-GERADO a partir de data/celulares.json via scripts/build_celulares_bundle.js.
 * Edite data/celulares.json e rode `node scripts/build_celulares_bundle.js` para atualizar.
 */
(function (root) {
  var DATA = {
  "version": "2026.12",
  "updatedAt": "2026-12-23",
  "methodology": {
    "summary": "Notas técnicas (0 a 10) calculadas de forma transparente a partir da ficha oficial de cada aparelho: Tela (painel, resolução e Hz), Desempenho (categoria do chipset e RAM), Câmera (sensor principal, OIS, lentes extras e frontal), Bateria (capacidade/autonomia oficial e potência de recarga) e Custo-Benefício (nota técnica ponderada frente ao preço de referência no Brasil).",
    "weights": {
      "tela": 0.22,
      "desempenho": 0.24,
      "camera": 0.24,
      "bateria": 0.2,
      "extras": 0.1
    }
  },
  "popularDuels": [
    {
      "label": "Galaxy A57 vs POCO X8 Pro",
      "ids": [
        "galaxy-a57-5g",
        "poco-x8-pro"
      ]
    },
    {
      "label": "Galaxy A37 vs Redmi Note 15",
      "ids": [
        "galaxy-a37-5g",
        "redmi-note-15"
      ]
    },
    {
      "label": "iPhone 16e vs iPhone 17e",
      "ids": [
        "iphone-16e",
        "iphone-17e"
      ]
    },
    {
      "label": "Galaxy S26 vs iPhone 17",
      "ids": [
        "galaxy-s26",
        "iphone-17"
      ]
    },
    {
      "label": "Edge 60 Pro vs Galaxy S26 FE",
      "ids": [
        "edge-60-pro",
        "galaxy-s26-fe"
      ]
    },
    {
      "label": "Moto G86 vs Edge 60 Fusion",
      "ids": [
        "moto-g86-5g",
        "edge-60-fusion"
      ]
    }
  ],
  "phones": [
    {
      "id": "galaxy-a06-5g",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy A06 5G (128GB)",
      "year": 2025,
      "tier": "entrada",
      "exactModel": [
        "a06",
        "5g"
      ],
      "price": 799,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy A06 5G 128GB",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "5G mais barato da Samsung",
      "pros": [
        "Um dos celulares 5G mais acessíveis do Brasil",
        "Bateria de 5.000 mAh com entrada para cartão microSD",
        "Promessa de 4 atualizações de Android na linha de entrada"
      ],
      "cons": [
        "Tela LCD com resolução HD+ (720p)",
        "Sem NFC para pagamento por aproximação"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": false,
        "hasIp68": false,
        "hasOled": false,
        "has120hz": false,
        "hasOis": false,
        "hasWireless": false,
        "hasMicroSd": true,
        "hasEsim": false
      },
      "scoreInputs": {
        "panelType": "lcd",
        "resTier": "hd",
        "hz": 90,
        "socTier": 3.8,
        "ramGb": 4,
        "cameraTier": 4.4,
        "batteryMah": 5000,
        "chargeW": 25,
        "ipLevel": "ip54",
        "updateYears": 4
      },
      "specs": {
        "tela": {
          "text": "6,7\" PLS LCD HD+ • 90 Hz",
          "num": 90
        },
        "processador": {
          "text": "Dimensity 6300 (6 nm)",
          "num": 3.8
        },
        "ram": {
          "text": "4 GB",
          "num": 4
        },
        "armazenamento": {
          "text": "128 GB (expansível microSD)",
          "num": 128
        },
        "camera": {
          "text": "50 MP + 2 MP prof.",
          "num": 50
        },
        "frontal": {
          "text": "8 MP",
          "num": 8
        },
        "bateria": {
          "text": "5.000 mAh",
          "num": 5000
        },
        "carregamento": {
          "text": "25 W com fio",
          "num": 25
        },
        "protecao": {
          "text": "IP54 (respingos)",
          "num": 54
        },
        "conectividade": {
          "text": "5G • Wi-Fi 5 • sem NFC • microSD"
        },
        "sistema": {
          "text": "Android 15 • até 4 anos de atualizações",
          "num": 4
        },
        "peso": {
          "text": "191 g",
          "num": 191
        }
      }
    },
    {
      "id": "moto-g35-5g",
      "cat": "celulares",
      "brand": "Motorola",
      "name": "Motorola Moto G35 5G (256GB)",
      "year": 2024,
      "tier": "entrada",
      "exactModel": [
        "g35"
      ],
      "price": 899,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Motorola Moto G35 5G 256GB",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "5G + NFC + 120 Hz barato",
      "pros": [
        "Tela Full HD+ de 120 Hz rara abaixo de R$ 1.000",
        "Traz 5G, NFC, som estéreo e 256 GB de armazenamento",
        "Câmera ultrawide de 8 MP e gravação em 4K"
      ],
      "cons": [
        "Apenas 4 GB de RAM física na versão brasileira",
        "Recarga lenta de 18 W"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": false,
        "hasOled": false,
        "has120hz": true,
        "hasOis": false,
        "hasWireless": false,
        "hasMicroSd": true,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "lcd",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 4.2,
        "ramGb": 4,
        "cameraTier": 5.3,
        "batteryMah": 5000,
        "chargeW": 18,
        "ipLevel": "basic",
        "updateYears": 2
      },
      "specs": {
        "tela": {
          "text": "6,72\" IPS LCD FHD+ • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Unisoc T760 (6 nm)",
          "num": 4.2
        },
        "ram": {
          "text": "4 GB",
          "num": 4
        },
        "armazenamento": {
          "text": "256 GB (expansível microSD)",
          "num": 256
        },
        "camera": {
          "text": "50 MP + 8 MP ultrawide",
          "num": 50
        },
        "frontal": {
          "text": "16 MP",
          "num": 16
        },
        "bateria": {
          "text": "5.000 mAh",
          "num": 5000
        },
        "carregamento": {
          "text": "18 W com fio",
          "num": 18
        },
        "protecao": {
          "text": "Repelente à água • Gorilla Glass 3",
          "num": 52
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • microSD"
        },
        "sistema": {
          "text": "Android 14 • até 2 anos de suporte",
          "num": 2
        },
        "peso": {
          "text": "188 g",
          "num": 188
        }
      }
    },
    {
      "id": "galaxy-a16-5g",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy A16 5G (128GB)",
      "year": 2024,
      "tier": "entrada",
      "exactModel": [
        "a16",
        "5g"
      ],
      "price": 1049,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy A16 5G",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "AMOLED + 5G + 6 anos de suporte",
      "pros": [
        "Tela Super AMOLED Full HD+ de 90 Hz na faixa de entrada",
        "6 anos de atualizações de Android e segurança",
        "5G, NFC e certificação IP54"
      ],
      "cons": [
        "Versão de entrada com 4 GB de RAM limita multitarefa",
        "Som mono e recarga de 25 W"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": false,
        "hasOled": true,
        "has120hz": false,
        "hasOis": false,
        "hasWireless": false,
        "hasMicroSd": true,
        "hasEsim": false
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 90,
        "socTier": 4.6,
        "ramGb": 4,
        "cameraTier": 5.2,
        "batteryMah": 5000,
        "chargeW": 25,
        "ipLevel": "ip54",
        "updateYears": 6
      },
      "specs": {
        "tela": {
          "text": "6,7\" Super AMOLED FHD+ • 90 Hz",
          "num": 90
        },
        "processador": {
          "text": "Exynos 1330 (5 nm)",
          "num": 4.6
        },
        "ram": {
          "text": "4 GB ou 8 GB",
          "num": 4
        },
        "armazenamento": {
          "text": "128 GB ou 256 GB (microSD)",
          "num": 128
        },
        "camera": {
          "text": "50 MP + 5 MP ultrawide + 2 MP macro",
          "num": 50
        },
        "frontal": {
          "text": "13 MP",
          "num": 13
        },
        "bateria": {
          "text": "5.000 mAh",
          "num": 5000
        },
        "carregamento": {
          "text": "25 W com fio",
          "num": 25
        },
        "protecao": {
          "text": "IP54 (respingos e poeira)",
          "num": 54
        },
        "conectividade": {
          "text": "5G • NFC • Wi-Fi 5 • microSD"
        },
        "sistema": {
          "text": "Android 14 • até 6 anos de atualizações",
          "num": 6
        },
        "peso": {
          "text": "200 g",
          "num": 200
        }
      }
    },
    {
      "id": "galaxy-a17-5g",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy A17 5G (128GB)",
      "year": 2025,
      "tier": "entrada",
      "exactModel": [
        "a17",
        "5g"
      ],
      "price": 1199,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy A17 5G",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "AMOLED + OIS de entrada",
      "pros": [
        "Tela Super AMOLED Full HD+ de 90 Hz com Gorilla Glass Victus",
        "Câmera de 50 MP com estabilização óptica (OIS) na linha A1x",
        "6 anos de atualizações oficiais de Android"
      ],
      "cons": [
        "Ainda mantém taxa de 90 Hz e entalhe em gota",
        "Recarga máxima de 25 W"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": false,
        "hasOled": true,
        "has120hz": false,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": true,
        "hasEsim": false
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 90,
        "socTier": 4.9,
        "ramGb": 6,
        "cameraTier": 5.9,
        "batteryMah": 5000,
        "chargeW": 25,
        "ipLevel": "ip54",
        "updateYears": 6
      },
      "specs": {
        "tela": {
          "text": "6,7\" Super AMOLED FHD+ • 90 Hz",
          "num": 90
        },
        "processador": {
          "text": "Exynos 1330 (5 nm)",
          "num": 4.9
        },
        "ram": {
          "text": "6 GB ou 8 GB",
          "num": 6
        },
        "armazenamento": {
          "text": "128 GB ou 256 GB (microSD)",
          "num": 128
        },
        "camera": {
          "text": "50 MP (OIS) + 5 MP ultrawide + 2 MP",
          "num": 50
        },
        "frontal": {
          "text": "13 MP",
          "num": 13
        },
        "bateria": {
          "text": "5.000 mAh",
          "num": 5000
        },
        "carregamento": {
          "text": "25 W com fio",
          "num": 25
        },
        "protecao": {
          "text": "IP54 • Gorilla Glass Victus",
          "num": 54
        },
        "conectividade": {
          "text": "5G • NFC • Wi-Fi 5 • microSD"
        },
        "sistema": {
          "text": "Android 15 • até 6 anos de atualizações",
          "num": 6
        },
        "peso": {
          "text": "192 g",
          "num": 192
        }
      }
    },
    {
      "id": "poco-c85",
      "cat": "celulares",
      "brand": "Xiaomi",
      "name": "Xiaomi POCO C85 NFC (256GB)",
      "year": 2025,
      "tier": "intermediario",
      "exactModel": [
        "c85"
      ],
      "rating": 4.9,
      "ratingText": "4,9 (175 avaliações)",
      "price": 1243,
      "store": "Shopee",
      "priceDate": "Out/2026",
      "shopeeQuery": "Smartphone Xiaomi Poco C85",
      "img": "img/poco_c85.jpg",
      "articleUrl": "/celulares",
      "tag": "Tela 120 Hz, 256 GB e NFC",
      "pros": [
        "Já sai com 8 GB de RAM e 256 GB de armazenamento",
        "Tela grande de 6,88\" com 120 Hz e NFC para pagamentos",
        "Bateria de 5.160 mAh com excelente avaliação de compradores"
      ],
      "cons": [
        "Conexão 4G (sem 5G)",
        "Tela LCD com resolução HD+"
      ],
      "flags": {
        "has5g": false,
        "hasNfc": true,
        "hasIp68": false,
        "hasOled": false,
        "has120hz": true,
        "hasOis": false,
        "hasWireless": false,
        "hasMicroSd": true,
        "hasEsim": false
      },
      "scoreInputs": {
        "panelType": "lcd",
        "resTier": "hd",
        "hz": 120,
        "socTier": 4.3,
        "ramGb": 8,
        "cameraTier": 5,
        "batteryMah": 5160,
        "chargeW": 18,
        "ipLevel": "none",
        "updateYears": 2
      },
      "specs": {
        "tela": {
          "text": "6,88\" IPS LCD HD+ • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Helio G81-Ultra (12 nm)",
          "num": 4.3
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB (expansível microSD)",
          "num": 256
        },
        "camera": {
          "text": "50 MP AI + sensor auxiliar",
          "num": 50
        },
        "frontal": {
          "text": "13 MP",
          "num": 13
        },
        "bateria": {
          "text": "5.160 mAh",
          "num": 5160
        },
        "carregamento": {
          "text": "18 W com fio",
          "num": 18
        },
        "protecao": {
          "text": "Sem certificação IP oficial",
          "num": 0
        },
        "conectividade": {
          "text": "4G • NFC • Wi-Fi 5 • microSD"
        },
        "sistema": {
          "text": "Android / HyperOS • ~2 anos de suporte",
          "num": 2
        },
        "peso": {
          "text": "204 g",
          "num": 204
        }
      }
    },
    {
      "id": "moto-g56-5g",
      "cat": "celulares",
      "brand": "Motorola",
      "name": "Motorola Moto G56 5G (256GB)",
      "year": 2025,
      "tier": "intermediario",
      "exactModel": [
        "g56"
      ],
      "price": 1299,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Motorola Moto G56 5G 256GB",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "IP68/IP69 e 5G resistente",
      "pros": [
        "Proteção IP68/IP69 e certificação militar MIL-STD-810H",
        "256 GB, 8 GB de RAM, 5G e NFC no conjunto",
        "Bateria de 5.200 mAh com recarga TurboPower de 30 W"
      ],
      "cons": [
        "Painel IPS LCD em vez de AMOLED",
        "Menos anos de atualização que rivais da Samsung"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": false,
        "has120hz": true,
        "hasOis": false,
        "hasWireless": false,
        "hasMicroSd": true,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "lcd",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 5.5,
        "ramGb": 8,
        "cameraTier": 6,
        "batteryMah": 5200,
        "chargeW": 30,
        "ipLevel": "ip69",
        "updateYears": 2
      },
      "specs": {
        "tela": {
          "text": "6,72\" IPS LCD FHD+ • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Dimensity 7060 (6 nm)",
          "num": 5.5
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB (expansível microSD)",
          "num": 256
        },
        "camera": {
          "text": "50 MP Sony LYT-600 + 8 MP ultrawide",
          "num": 50
        },
        "frontal": {
          "text": "32 MP",
          "num": 32
        },
        "bateria": {
          "text": "5.200 mAh",
          "num": 5200
        },
        "carregamento": {
          "text": "30 W com fio",
          "num": 30
        },
        "protecao": {
          "text": "IP68 / IP69 + MIL-STD-810H • Gorilla Glass 7i",
          "num": 69
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • microSD"
        },
        "sistema": {
          "text": "Android 15 • até 2 anos de Android",
          "num": 2
        },
        "peso": {
          "text": "200 g",
          "num": 200
        }
      }
    },
    {
      "id": "galaxy-a26-5g",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy A26 5G (256GB)",
      "year": 2025,
      "tier": "intermediario",
      "exactModel": [
        "a26",
        "5g"
      ],
      "price": 1399,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy A26 5G 256GB",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "IP67 + AMOLED 120 Hz acessível",
      "pros": [
        "Certificação IP67 contra água e tela Super AMOLED 120 Hz",
        "Câmera principal de 50 MP com OIS e 6 anos de atualizações",
        "Mantém slot para cartão microSD e NFC"
      ],
      "cons": [
        "Recarga limitada a 25 W e som mono",
        "Bordas frontais mais largas com entalhe em gota"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": true,
        "hasEsim": false
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 5.8,
        "ramGb": 8,
        "cameraTier": 6.3,
        "batteryMah": 5000,
        "chargeW": 25,
        "ipLevel": "ip67",
        "updateYears": 6
      },
      "specs": {
        "tela": {
          "text": "6,7\" Super AMOLED FHD+ • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Exynos 1380 (5 nm)",
          "num": 5.8
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB (expansível microSD)",
          "num": 256
        },
        "camera": {
          "text": "50 MP (OIS) + 8 MP ultrawide + 2 MP",
          "num": 50
        },
        "frontal": {
          "text": "13 MP",
          "num": 13
        },
        "bateria": {
          "text": "5.000 mAh",
          "num": 5000
        },
        "carregamento": {
          "text": "25 W com fio",
          "num": 25
        },
        "protecao": {
          "text": "IP67 • Gorilla Glass Victus+",
          "num": 67
        },
        "conectividade": {
          "text": "5G • NFC • Wi-Fi 5 • microSD"
        },
        "sistema": {
          "text": "Android 15 • até 6 anos de atualizações",
          "num": 6
        },
        "peso": {
          "text": "200 g",
          "num": 200
        }
      }
    },
    {
      "id": "redmi-note-14",
      "cat": "celulares",
      "brand": "Xiaomi",
      "name": "Xiaomi Redmi Note 14 4G (256GB)",
      "year": 2025,
      "tier": "intermediario",
      "exactModel": [
        "note 14"
      ],
      "price": 1399,
      "store": "Guia MDC",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Xiaomi Redmi Note 14 256GB",
      "img": null,
      "articleUrl": "/artigo-comparativo-celulares-2026",
      "tag": "Câmera 108 MP + 5.500 mAh",
      "pros": [
        "Tela AMOLED 120 Hz brilhante com Gorilla Glass 5",
        "Bateria grande de 5.500 mAh com recarga de 33 W",
        "Câmera de 108 MP, som estéreo e 256 GB"
      ],
      "cons": [
        "Versão 4G não possui rede 5G nem gravação 4K",
        "Sem lente ultrawide dedicada"
      ],
      "flags": {
        "has5g": false,
        "hasNfc": true,
        "hasIp68": false,
        "hasOled": true,
        "has120hz": true,
        "hasOis": false,
        "hasWireless": false,
        "hasMicroSd": true,
        "hasEsim": false
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 5,
        "ramGb": 8,
        "cameraTier": 5.8,
        "batteryMah": 5500,
        "chargeW": 33,
        "ipLevel": "ip54",
        "updateYears": 4
      },
      "specs": {
        "tela": {
          "text": "6,67\" AMOLED FHD+ • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Helio G99-Ultra (6 nm)",
          "num": 5
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB (expansível microSD)",
          "num": 256
        },
        "camera": {
          "text": "108 MP + 2 MP macro + 2 MP prof.",
          "num": 108
        },
        "frontal": {
          "text": "20 MP",
          "num": 20
        },
        "bateria": {
          "text": "5.500 mAh",
          "num": 5500
        },
        "carregamento": {
          "text": "33 W com fio",
          "num": 33
        },
        "protecao": {
          "text": "IP54 • Gorilla Glass 5",
          "num": 54
        },
        "conectividade": {
          "text": "4G • NFC • IR Blaster • microSD"
        },
        "sistema": {
          "text": "Android 14 / HyperOS • até 4 anos de atualizações",
          "num": 4
        },
        "peso": {
          "text": "196 g",
          "num": 196
        }
      }
    },
    {
      "id": "redmi-note-13-pro",
      "cat": "celulares",
      "brand": "Xiaomi",
      "name": "Xiaomi Redmi Note 13 Pro 5G (256GB)",
      "year": 2024,
      "tier": "intermediario",
      "exactModel": [
        "note 13 pro"
      ],
      "price": 1449.5,
      "store": "Shopee",
      "priceDate": "Out/2026",
      "shopeeQuery": "Smartphone Xiaomi Redmi Note 13 Pro 5G",
      "img": "img/redmi_note_13_pro.jpg",
      "articleUrl": "/celulares",
      "tag": "Câmera 200 MP + Tela 1.5K + 67W",
      "pros": [
        "Câmera principal de 200 MP com estabilização óptica (OIS)",
        "Tela AMOLED 1.5K de 120 Hz com Gorilla Glass Victus",
        "Carregamento rápido de 67 W e suporte a eSIM + NFC"
      ],
      "cons": [
        "Proteção apenas IP54 contra respingos",
        "Modelo de geração anterior com menos atualizações restantes"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": false,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "1.5k",
        "hz": 120,
        "socTier": 6.4,
        "ramGb": 8,
        "cameraTier": 7.1,
        "batteryMah": 5100,
        "chargeW": 67,
        "ipLevel": "ip54",
        "updateYears": 3
      },
      "specs": {
        "tela": {
          "text": "6,67\" AMOLED 1.5K • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Snapdragon 7s Gen 2 (4 nm)",
          "num": 6.4
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB",
          "num": 256
        },
        "camera": {
          "text": "200 MP (OIS) + 8 MP ultrawide + 2 MP",
          "num": 200
        },
        "frontal": {
          "text": "16 MP",
          "num": 16
        },
        "bateria": {
          "text": "5.100 mAh",
          "num": 5100
        },
        "carregamento": {
          "text": "67 W com fio",
          "num": 67
        },
        "protecao": {
          "text": "IP54 • Gorilla Glass Victus",
          "num": 54
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • IR Blaster"
        },
        "sistema": {
          "text": "Android / HyperOS • 3 atualizações",
          "num": 3
        },
        "peso": {
          "text": "187 g",
          "num": 187
        }
      }
    },
    {
      "id": "moto-g75-5g",
      "cat": "celulares",
      "brand": "Motorola",
      "name": "Motorola Moto G75 5G (256GB)",
      "year": 2024,
      "tier": "intermediario",
      "exactModel": [
        "g75"
      ],
      "price": 1499,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Motorola Moto G75 5G 256GB",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "IP68 + 5 anos Android + Sem fio",
      "pros": [
        "Proteção IP68 + certificação militar + recarga sem fio de 15 W",
        "5 atualizações de Android (raríssimo na Motorola)",
        "Snapdragon 6 Gen 3 com câmera Sony LYT-600 (OIS) e vídeo 4K"
      ],
      "cons": [
        "Tela IPS LCD em vez de pOLED/AMOLED",
        "Bordas frontais um pouco mais espessas"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": false,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": true,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "lcd",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 6.4,
        "ramGb": 8,
        "cameraTier": 6.7,
        "batteryMah": 5000,
        "chargeW": 30,
        "ipLevel": "ip68",
        "updateYears": 5
      },
      "specs": {
        "tela": {
          "text": "6,78\" IPS LCD FHD+ • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Snapdragon 6 Gen 3 (4 nm)",
          "num": 6.4
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB (expansível microSD)",
          "num": 256
        },
        "camera": {
          "text": "50 MP Sony LYT-600 (OIS) + 8 MP UW",
          "num": 50
        },
        "frontal": {
          "text": "16 MP (4K)",
          "num": 16
        },
        "bateria": {
          "text": "5.000 mAh",
          "num": 5000
        },
        "carregamento": {
          "text": "30 W com fio • 15 W sem fio",
          "num": 30
        },
        "protecao": {
          "text": "IP68 + MIL-STD-810H • Gorilla Glass 5",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6E • microSD"
        },
        "sistema": {
          "text": "Android 14 • até 5 anos de Android",
          "num": 5
        },
        "peso": {
          "text": "205 g",
          "num": 205
        }
      }
    },
    {
      "id": "galaxy-a36-5g",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy A36 5G (128GB)",
      "year": 2025,
      "tier": "intermediario",
      "exactModel": [
        "a36",
        "5g"
      ],
      "price": 1599,
      "store": "Guia MDC",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy A36 5G",
      "img": null,
      "articleUrl": "/artigo-comparativo-celulares-2026",
      "tag": "Snapdragon 6 Gen 3 + IP67 + 45W",
      "pros": [
        "Tela Super AMOLED 120 Hz com Gorilla Glass Victus+",
        "Processador Snapdragon 6 Gen 3 (4 nm) e recarga de 45 W",
        "IP67 e 6 anos de atualizações Android"
      ],
      "cons": [
        "Perdeu entrada para cartão microSD",
        "Quando próximo do preço do A37, o sucessor compensa mais"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 6.4,
        "ramGb": 6,
        "cameraTier": 6.7,
        "batteryMah": 5000,
        "chargeW": 45,
        "ipLevel": "ip67",
        "updateYears": 6
      },
      "specs": {
        "tela": {
          "text": "6,7\" Super AMOLED FHD+ • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Snapdragon 6 Gen 3 (4 nm)",
          "num": 6.4
        },
        "ram": {
          "text": "6 GB ou 8 GB",
          "num": 6
        },
        "armazenamento": {
          "text": "128 GB ou 256 GB (sem microSD)",
          "num": 128
        },
        "camera": {
          "text": "50 MP (OIS) + 8 MP UW + 5 MP macro",
          "num": 50
        },
        "frontal": {
          "text": "12 MP (4K)",
          "num": 12
        },
        "bateria": {
          "text": "5.000 mAh",
          "num": 5000
        },
        "carregamento": {
          "text": "45 W com fio",
          "num": 45
        },
        "protecao": {
          "text": "IP67 • Gorilla Glass Victus+",
          "num": 67
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6"
        },
        "sistema": {
          "text": "Android 15 • até 6 anos de atualizações",
          "num": 6
        },
        "peso": {
          "text": "195 g",
          "num": 195
        }
      }
    },
    {
      "id": "galaxy-a37-5g",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy A37 5G (256GB)",
      "year": 2026,
      "tier": "intermediario",
      "exactModel": [
        "a37",
        "5g"
      ],
      "price": 1749,
      "store": "Guia MDC",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy A37 5G",
      "img": "img/capas/capa-a37-note15-poco-x8-pro.jpg",
      "articleUrl": "/artigo-galaxy-a37-vs-redmi-note-15-vs-poco-x8-pro",
      "tag": "IP68 abaixo de R$ 1.900",
      "pros": [
        "Salto para certificação IP68 contra água na linha A3x",
        "Chip Exynos 1480 com GPU Xclipse 530 e tela AMOLED 120 Hz",
        "Android 16 de fábrica com até 6 anos de atualizações"
      ],
      "cons": [
        "Sem slot para cartão microSD",
        "Carregador de 45 W vendido separadamente"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 7,
        "ramGb": 8,
        "cameraTier": 7,
        "batteryMah": 5000,
        "chargeW": 45,
        "ipLevel": "ip68",
        "updateYears": 6
      },
      "specs": {
        "tela": {
          "text": "6,7\" Super AMOLED FHD+ • 120 Hz (~1.900 nits)",
          "num": 120
        },
        "processador": {
          "text": "Exynos 1480 (4 nm • GPU Xclipse 530)",
          "num": 7
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB (sem microSD)",
          "num": 256
        },
        "camera": {
          "text": "50 MP (OIS) + 8 MP UW + 5 MP macro",
          "num": 50
        },
        "frontal": {
          "text": "12 MP (4K)",
          "num": 12
        },
        "bateria": {
          "text": "5.000 mAh",
          "num": 5000
        },
        "carregamento": {
          "text": "45 W com fio",
          "num": 45
        },
        "protecao": {
          "text": "IP68 (1,5 m) • Gorilla Glass Victus+",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6"
        },
        "sistema": {
          "text": "Android 16 / One UI • até 6 anos",
          "num": 6
        },
        "peso": {
          "text": "195 g",
          "num": 195
        }
      }
    },
    {
      "id": "redmi-note-15",
      "cat": "celulares",
      "brand": "Xiaomi",
      "name": "Xiaomi Redmi Note 15 5G (256GB)",
      "year": 2026,
      "tier": "intermediario",
      "exactModel": [
        "note 15"
      ],
      "price": 1699,
      "store": "Guia MDC",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Xiaomi Redmi Note 15 5G 256GB",
      "img": null,
      "articleUrl": "/artigo-galaxy-a37-vs-redmi-note-15-vs-poco-x8-pro",
      "tag": "Tela 3.200 nits + 108 MP + 5.520 mAh",
      "pros": [
        "Tela AMOLED 120 Hz com brilho altíssimo de até 3.200 nits",
        "Bateria de 5.520 mAh e câmera principal de 108 MP + 8 MP ultrawide",
        "Snapdragon 6 Gen 3 com ótima eficiência energética"
      ],
      "cons": [
        "Proteção IP64 (apenas respingos, não submersão como o A37)",
        "Menos anos de suporte de sistema que a linha Galaxy A"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": false,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": true,
        "hasEsim": false
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 6.5,
        "ramGb": 8,
        "cameraTier": 7,
        "batteryMah": 5520,
        "chargeW": 45,
        "ipLevel": "ip64",
        "updateYears": 4
      },
      "specs": {
        "tela": {
          "text": "6,77\" AMOLED FHD+ • 120 Hz (3.200 nits)",
          "num": 120
        },
        "processador": {
          "text": "Snapdragon 6 Gen 3 (4 nm)",
          "num": 6.5
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB",
          "num": 256
        },
        "camera": {
          "text": "108 MP (OIS) + 8 MP ultrawide",
          "num": 108
        },
        "frontal": {
          "text": "20 MP",
          "num": 20
        },
        "bateria": {
          "text": "5.520 mAh",
          "num": 5520
        },
        "carregamento": {
          "text": "45 W com fio",
          "num": 45
        },
        "protecao": {
          "text": "IP64 (respingos e poeira)",
          "num": 64
        },
        "conectividade": {
          "text": "5G • NFC • IR Blaster • microSD"
        },
        "sistema": {
          "text": "Android 15 / HyperOS 2 • até 4 anos",
          "num": 4
        },
        "peso": {
          "text": "188 g",
          "num": 188
        }
      }
    },
    {
      "id": "moto-g86-5g",
      "cat": "celulares",
      "brand": "Motorola",
      "name": "Motorola Moto G86 5G (256GB)",
      "year": 2025,
      "tier": "intermediario",
      "exactModel": [
        "g86"
      ],
      "price": 1799,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Motorola Moto G86 5G 256GB",
      "img": "img/moto_g86.png",
      "articleUrl": "/celulares",
      "tag": "Tela 1.5K pOLED + IP68/IP69",
      "pros": [
        "Tela pOLED 1.5K (1220p) de 120 Hz muito nítida para a faixa",
        "Certificação IP68/IP69 + padrão militar + Gorilla Glass 7i",
        "Dimensity 7300, câmera Sony LYT-600 (OIS) e 256 GB"
      ],
      "cons": [
        "Recarga de 30 W é mais lenta que no Edge 60 Fusion",
        "Política de atualizações mais curta que Samsung"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": true,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "1.5k",
        "hz": 120,
        "socTier": 6.8,
        "ramGb": 8,
        "cameraTier": 7.1,
        "batteryMah": 5200,
        "chargeW": 30,
        "ipLevel": "ip69",
        "updateYears": 3
      },
      "specs": {
        "tela": {
          "text": "6,67\" pOLED 1.5K • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Dimensity 7300 (4 nm)",
          "num": 6.8
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB (expansível microSD)",
          "num": 256
        },
        "camera": {
          "text": "50 MP Sony LYT-600 (OIS) + 8 MP UW",
          "num": 50
        },
        "frontal": {
          "text": "32 MP (4K)",
          "num": 32
        },
        "bateria": {
          "text": "5.200 mAh",
          "num": 5200
        },
        "carregamento": {
          "text": "30 W com fio",
          "num": 30
        },
        "protecao": {
          "text": "IP68 / IP69 + MIL-STD-810H • Gorilla Glass 7i",
          "num": 69
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6 • microSD"
        },
        "sistema": {
          "text": "Android 15 • até 3 anos de suporte",
          "num": 3
        },
        "peso": {
          "text": "185 g",
          "num": 185
        }
      }
    },
    {
      "id": "edge-60-fusion",
      "cat": "celulares",
      "brand": "Motorola",
      "name": "Motorola Edge 60 Fusion 5G (256GB)",
      "year": 2025,
      "tier": "intermediario",
      "exactModel": [
        "edge 60 fusion"
      ],
      "price": 1899,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Motorola Edge 60 Fusion 5G 256GB",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "IP69 + Recarga 68 W + Sony LYT-700C",
      "pros": [
        "Câmera Sony LYT-700C de 50 MP (OIS) + ultrawide de 13 MP",
        "Tela curva pOLED 1.5K de 120 Hz e certificação IP68/IP69",
        "Recarga rápida TurboPower de 68 W na caixa"
      ],
      "cons": [
        "Tela curva divide opiniões para películas",
        "3 atualizações de Android (menos que a linha Galaxy A)"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": true,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "1.5k",
        "hz": 120,
        "socTier": 6.9,
        "ramGb": 8,
        "cameraTier": 7.5,
        "batteryMah": 5200,
        "chargeW": 68,
        "ipLevel": "ip69",
        "updateYears": 3
      },
      "specs": {
        "tela": {
          "text": "6,67\" pOLED Quad-Curve 1.5K • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Dimensity 7300 (4 nm)",
          "num": 6.9
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB (expansível microSD)",
          "num": 256
        },
        "camera": {
          "text": "50 MP Sony LYT-700C (OIS) + 13 MP UW",
          "num": 50
        },
        "frontal": {
          "text": "32 MP (4K)",
          "num": 32
        },
        "bateria": {
          "text": "5.200 mAh",
          "num": 5200
        },
        "carregamento": {
          "text": "68 W com fio",
          "num": 68
        },
        "protecao": {
          "text": "IP68 / IP69 + MIL-STD-810H • Gorilla Glass 7i",
          "num": 69
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6 • microSD"
        },
        "sistema": {
          "text": "Android 15 • 3 grandes atualizações",
          "num": 3
        },
        "peso": {
          "text": "178 g",
          "num": 178
        }
      }
    },
    {
      "id": "redmi-note-14-pro-5g",
      "cat": "celulares",
      "brand": "Xiaomi",
      "name": "Xiaomi Redmi Note 14 Pro 5G (256GB)",
      "year": 2025,
      "tier": "intermediario",
      "exactModel": [
        "note 14 pro",
        "5g"
      ],
      "price": 2003,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Xiaomi Redmi Note 14 Pro 5G 256GB",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "200 MP + IP68 + AMOLED 1.5K",
      "pros": [
        "Câmera de 200 MP com OIS e certificação IP68 contra água",
        "Tela AMOLED curva 1.5K de 120 Hz com Gorilla Glass Victus 2",
        "Dimensity 7300-Ultra, 5.110 mAh e recarga de 45 W"
      ],
      "cons": [
        "Sem slot para cartão microSD",
        "HyperOS traz aplicativos pré-instalados que exigem limpeza"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "1.5k",
        "hz": 120,
        "socTier": 7,
        "ramGb": 8,
        "cameraTier": 7.7,
        "batteryMah": 5110,
        "chargeW": 45,
        "ipLevel": "ip68",
        "updateYears": 4
      },
      "specs": {
        "tela": {
          "text": "6,67\" AMOLED 1.5K • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Dimensity 7300-Ultra (4 nm)",
          "num": 7
        },
        "ram": {
          "text": "8 GB ou 12 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB ou 512 GB",
          "num": 256
        },
        "camera": {
          "text": "200 MP (OIS) + 8 MP UW + 2 MP macro",
          "num": 200
        },
        "frontal": {
          "text": "20 MP",
          "num": 20
        },
        "bateria": {
          "text": "5.110 mAh",
          "num": 5110
        },
        "carregamento": {
          "text": "45 W com fio",
          "num": 45
        },
        "protecao": {
          "text": "IP68 • Gorilla Glass Victus 2",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6 • IR Blaster"
        },
        "sistema": {
          "text": "Android 14 / HyperOS • até 4 anos",
          "num": 4
        },
        "peso": {
          "text": "190 g",
          "num": 190
        }
      }
    },
    {
      "id": "galaxy-s23-fe",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy S23 FE (256GB)",
      "year": 2023,
      "tier": "intermediario",
      "exactModel": [
        "s23 fe"
      ],
      "price": 2003.55,
      "store": "Shopee",
      "priceDate": "Out/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy S23 FE 256GB",
      "img": "img/galaxy_s23_fe.jpg",
      "articleUrl": "/celulares",
      "tag": "Zoom óptico 3x + Samsung DeX",
      "pros": [
        "Câmera teleobjetiva com zoom óptico de 3x (rara nessa faixa)",
        "IP68, carregamento sem fio e modo Samsung DeX",
        "256 GB de armazenamento e tela Dynamic AMOLED 2X de 120 Hz"
      ],
      "cons": [
        "Bateria de 4.500 mAh e recarga de 25 W são modestas",
        "Modelo de 2023 com bordas mais largas e menos ciclos futuros"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 7.5,
        "ramGb": 8,
        "cameraTier": 8,
        "batteryMah": 4500,
        "chargeW": 25,
        "ipLevel": "ip68",
        "updateYears": 4
      },
      "specs": {
        "tela": {
          "text": "6,4\" Dynamic AMOLED 2X FHD+ • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Exynos 2200 (4 nm)",
          "num": 7.5
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB",
          "num": 256
        },
        "camera": {
          "text": "50 MP (OIS) + 12 MP UW + 8 MP tele 3x",
          "num": 50
        },
        "frontal": {
          "text": "10 MP (4K)",
          "num": 10
        },
        "bateria": {
          "text": "4.500 mAh",
          "num": 4500
        },
        "carregamento": {
          "text": "25 W com fio • 15 W sem fio",
          "num": 25
        },
        "protecao": {
          "text": "IP68 • Alumínio + Gorilla Glass 5",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6E • DeX"
        },
        "sistema": {
          "text": "Android / One UI • 4 gerações de Android",
          "num": 4
        },
        "peso": {
          "text": "209 g",
          "num": 209
        }
      }
    },
    {
      "id": "edge-70-fusion",
      "cat": "celulares",
      "brand": "Motorola",
      "name": "Motorola Edge 70 Fusion 5G (256GB)",
      "year": 2026,
      "tier": "intermediario",
      "exactModel": [
        "edge 70 fusion"
      ],
      "price": 2038,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Motorola Edge 70 Fusion 256GB",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "Novo Sony LYTIA 710 + Snapdragon 7s Gen 3",
      "pros": [
        "Sensor principal atualizado Sony LYTIA 710 de 50 MP com OIS",
        "Snapdragon 7s Gen 3 (4 nm) com ótimo equilíbrio térmico",
        "Proteção IP68/IP69, tela pOLED 120 Hz e 5.200 mAh"
      ],
      "cons": [
        "Política de atualizações ainda atrás da Samsung",
        "Sem teleobjetiva dedicada"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "1.5k",
        "hz": 120,
        "socTier": 7.4,
        "ramGb": 8,
        "cameraTier": 7.8,
        "batteryMah": 5200,
        "chargeW": 68,
        "ipLevel": "ip69",
        "updateYears": 3
      },
      "specs": {
        "tela": {
          "text": "6,7\" pOLED 1.5K • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Snapdragon 7s Gen 3 (4 nm)",
          "num": 7.4
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB",
          "num": 256
        },
        "camera": {
          "text": "50 MP Sony LYTIA 710 (OIS) + 13 MP UW",
          "num": 50
        },
        "frontal": {
          "text": "32 MP (4K)",
          "num": 32
        },
        "bateria": {
          "text": "5.200 mAh",
          "num": 5200
        },
        "carregamento": {
          "text": "68 W com fio",
          "num": 68
        },
        "protecao": {
          "text": "IP68 / IP69 + MIL-STD-810H",
          "num": 69
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6"
        },
        "sistema": {
          "text": "Android 16 • 3 grandes atualizações",
          "num": 3
        },
        "peso": {
          "text": "180 g",
          "num": 180
        }
      }
    },
    {
      "id": "galaxy-a56-5g",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy A56 5G (256GB)",
      "year": 2025,
      "tier": "intermediario",
      "exactModel": [
        "a56",
        "5g"
      ],
      "price": 2099,
      "store": "Guia MDC",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy A56 5G 256GB",
      "img": "img/capas/capa-galaxy-a57-vs-a56-vs-a37.jpg",
      "articleUrl": "/artigo-galaxy-a57-vs-a56-vs-a37",
      "tag": "Alumínio + Exynos 1580 + 45W",
      "pros": [
        "Acabamento premium em alumínio + Gorilla Glass Victus+",
        "Chip Exynos 1580 rápido, câmera 50 MP (OIS) + 12 MP ultrawide",
        "Recarga rápida de 45 W e 6 anos de atualizações"
      ],
      "cons": [
        "IP67 (o A57 evoluiu para IP68 e corpo mais fino)",
        "Sem entrada microSD"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 7.6,
        "ramGb": 8,
        "cameraTier": 7.6,
        "batteryMah": 5000,
        "chargeW": 45,
        "ipLevel": "ip67",
        "updateYears": 6
      },
      "specs": {
        "tela": {
          "text": "6,7\" Super AMOLED FHD+ • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Exynos 1580 (4 nm)",
          "num": 7.6
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB (sem microSD)",
          "num": 256
        },
        "camera": {
          "text": "50 MP (OIS) + 12 MP UW + 5 MP macro",
          "num": 50
        },
        "frontal": {
          "text": "12 MP (4K)",
          "num": 12
        },
        "bateria": {
          "text": "5.000 mAh",
          "num": 5000
        },
        "carregamento": {
          "text": "45 W com fio",
          "num": 45
        },
        "protecao": {
          "text": "IP67 • Alumínio + Gorilla Glass Victus+",
          "num": 67
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6"
        },
        "sistema": {
          "text": "Android 15 • até 6 anos de atualizações",
          "num": 6
        },
        "peso": {
          "text": "198 g",
          "num": 198
        }
      }
    },
    {
      "id": "galaxy-a57-5g",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy A57 5G (256GB)",
      "year": 2026,
      "tier": "intermediario-premium",
      "exactModel": [
        "a57",
        "5g"
      ],
      "price": 2299,
      "store": "Guia MDC",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy A57 5G 256GB",
      "img": "img/capas/capa-galaxy-a57-vs-a56-vs-a37.jpg",
      "articleUrl": "/artigo-galaxy-a57-vs-a56-vs-a37",
      "tag": "Melhor intermediário equilibrado 2026",
      "pros": [
        "Corpo fino de 6,9 mm e 179 g em alumínio + IP68",
        "Chip Exynos 1680 + tela Super AMOLED+ 120 Hz com bordas finas",
        "Android 16 de fábrica com até 6 anos de atualizações"
      ],
      "cons": [
        "Carregamento de 45 W é mais lento que rivais POCO",
        "Sem slot para cartão microSD nem recarga sem fio"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 8,
        "ramGb": 8,
        "cameraTier": 8,
        "batteryMah": 5000,
        "chargeW": 45,
        "ipLevel": "ip68",
        "updateYears": 6
      },
      "specs": {
        "tela": {
          "text": "6,7\" Super AMOLED+ FHD+ • 120 Hz • HDR10+",
          "num": 120
        },
        "processador": {
          "text": "Exynos 1680 (4 nm)",
          "num": 8
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB (sem microSD)",
          "num": 256
        },
        "camera": {
          "text": "50 MP (OIS) + 12 MP UW + 5 MP macro",
          "num": 50
        },
        "frontal": {
          "text": "12 MP (4K)",
          "num": 12
        },
        "bateria": {
          "text": "5.000 mAh",
          "num": 5000
        },
        "carregamento": {
          "text": "45 W com fio",
          "num": 45
        },
        "protecao": {
          "text": "IP68 (1,5 m) • Alumínio + Victus+",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6"
        },
        "sistema": {
          "text": "Android 16 / One UI • até 6 anos",
          "num": 6
        },
        "peso": {
          "text": "179 g",
          "num": 179
        }
      }
    },
    {
      "id": "poco-x7-pro",
      "cat": "celulares",
      "brand": "Xiaomi",
      "name": "Xiaomi POCO X7 Pro 5G (256GB)",
      "year": 2025,
      "tier": "intermediario-premium",
      "exactModel": [
        "x7 pro"
      ],
      "price": 2299,
      "store": "Guia MDC",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Xiaomi POCO X7 Pro 5G 256GB",
      "img": null,
      "articleUrl": "/artigo-comparativo-celulares-2026",
      "tag": "Potência gamer + 6.000 mAh + 90W",
      "pros": [
        "Dimensity 8400-Ultra entrega desempenho de quase topo de linha",
        "Bateria de 6.000 mAh com recarga ultrarrápida de 90 W",
        "Certificação IP68 e tela AMOLED 1.5K de 120 Hz"
      ],
      "cons": [
        "Ultrawide básica de 8 MP e sem zoom óptico",
        "Sem suporte a eSIM"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": false,
        "hasEsim": false
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "1.5k",
        "hz": 120,
        "socTier": 8.6,
        "ramGb": 12,
        "cameraTier": 7.3,
        "batteryMah": 6000,
        "chargeW": 90,
        "ipLevel": "ip68",
        "updateYears": 3
      },
      "specs": {
        "tela": {
          "text": "6,67\" AMOLED 1.5K • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Dimensity 8400-Ultra (4 nm)",
          "num": 8.6
        },
        "ram": {
          "text": "12 GB",
          "num": 12
        },
        "armazenamento": {
          "text": "256 GB ou 512 GB (UFS 4.0)",
          "num": 256
        },
        "camera": {
          "text": "50 MP (OIS) + 8 MP ultrawide",
          "num": 50
        },
        "frontal": {
          "text": "20 MP",
          "num": 20
        },
        "bateria": {
          "text": "6.000 mAh",
          "num": 6000
        },
        "carregamento": {
          "text": "90 W com fio",
          "num": 90
        },
        "protecao": {
          "text": "IP68 • Gorilla Glass 7i",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • Wi-Fi 6 • IR Blaster"
        },
        "sistema": {
          "text": "Android 15 / HyperOS 2 • até 3 anos",
          "num": 3
        },
        "peso": {
          "text": "195 g",
          "num": 195
        }
      }
    },
    {
      "id": "poco-x8-pro",
      "cat": "celulares",
      "brand": "Xiaomi",
      "name": "Xiaomi POCO X8 Pro 5G (256GB)",
      "year": 2026,
      "tier": "intermediario-premium",
      "exactModel": [
        "x8 pro"
      ],
      "price": 2499,
      "store": "Guia MDC",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Xiaomi POCO X8 Pro 5G 256GB",
      "img": "img/capas/capa-poco-x8-vs-f8-2027.jpg",
      "articleUrl": "/artigo-poco-x8-pro-vs-poco-f8-pro",
      "tag": "Rei dos jogos: 6.500 mAh + 100W",
      "pros": [
        "Dimensity 8500-Ultra + UFS 4.1: máximo desempenho por real",
        "Bateria silício-carbono de 6.500 mAh com recarga de 100 W",
        "Tela AMOLED 1.5K 120 Hz (3.500 nits) e proteção IP68/IP69"
      ],
      "cons": [
        "Ultrawide simples de 8 MP e sem lente teleobjetiva",
        "Garantia oficial depende do canal de compra (importado vs nacional)"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": false,
        "hasEsim": false
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "1.5k",
        "hz": 120,
        "socTier": 9,
        "ramGb": 12,
        "cameraTier": 7.6,
        "batteryMah": 6500,
        "chargeW": 100,
        "ipLevel": "ip69",
        "updateYears": 4
      },
      "specs": {
        "tela": {
          "text": "6,59\" AMOLED 1.5K • 120 Hz (3.500 nits)",
          "num": 120
        },
        "processador": {
          "text": "Dimensity 8500-Ultra (4 nm)",
          "num": 9
        },
        "ram": {
          "text": "12 GB LPDDR5X",
          "num": 12
        },
        "armazenamento": {
          "text": "256 GB ou 512 GB (UFS 4.1)",
          "num": 256
        },
        "camera": {
          "text": "50 MP Sony IMX882 (OIS) + 8 MP UW",
          "num": 50
        },
        "frontal": {
          "text": "20 MP",
          "num": 20
        },
        "bateria": {
          "text": "6.500 mAh (silício-carbono)",
          "num": 6500
        },
        "carregamento": {
          "text": "100 W com fio",
          "num": 100
        },
        "protecao": {
          "text": "IP68 / IP69 • Gorilla Glass 7i",
          "num": 69
        },
        "conectividade": {
          "text": "5G • NFC • Wi-Fi 6 • IR Blaster"
        },
        "sistema": {
          "text": "Android 16 / HyperOS 3 • até 4 anos",
          "num": 4
        },
        "peso": {
          "text": "198 g",
          "num": 198
        }
      }
    },
    {
      "id": "edge-60-pro",
      "cat": "celulares",
      "brand": "Motorola",
      "name": "Motorola Edge 60 Pro 5G (256GB)",
      "year": 2025,
      "tier": "intermediario-premium",
      "exactModel": [
        "edge 60 pro"
      ],
      "price": 2698,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Motorola Edge 60 Pro 5G 256GB",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "6.000 mAh + 90W + Zoom 3x + IP69",
      "pros": [
        "Bateria gigante de 6.000 mAh com recarga de 90 W + 15 W sem fio",
        "Conjunto triplo completo (50 MP + 50 MP UW + tele 3x) e frontal de 50 MP",
        "12 GB de RAM, Dimensity 8350 e resistência IP68/IP69"
      ],
      "cons": [
        "Tela Quad-Curve pode gerar toques acidentais sem capinha",
        "Menos anos de atualização Android que Samsung e Apple"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "1.5k",
        "hz": 120,
        "socTier": 8.4,
        "ramGb": 12,
        "cameraTier": 8.6,
        "batteryMah": 6000,
        "chargeW": 90,
        "ipLevel": "ip69",
        "updateYears": 3
      },
      "specs": {
        "tela": {
          "text": "6,7\" pOLED Quad-Curve 1.5K • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Dimensity 8350 (4 nm)",
          "num": 8.4
        },
        "ram": {
          "text": "12 GB",
          "num": 12
        },
        "armazenamento": {
          "text": "256 GB ou 512 GB",
          "num": 256
        },
        "camera": {
          "text": "50 MP (OIS) + 50 MP UW + 10 MP tele 3x",
          "num": 50
        },
        "frontal": {
          "text": "50 MP (4K)",
          "num": 50
        },
        "bateria": {
          "text": "6.000 mAh",
          "num": 6000
        },
        "carregamento": {
          "text": "90 W com fio • 15 W sem fio",
          "num": 90
        },
        "protecao": {
          "text": "IP68 / IP69 + MIL-STD-810H",
          "num": 69
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6E"
        },
        "sistema": {
          "text": "Android 15 • 3 grandes atualizações",
          "num": 3
        },
        "peso": {
          "text": "186 g",
          "num": 186
        }
      }
    },
    {
      "id": "galaxy-s26-fe",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy S26 FE (256GB)",
      "year": 2026,
      "tier": "intermediario-premium",
      "exactModel": [
        "s26 fe"
      ],
      "price": 2998,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy S26 FE 256GB",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "Topo acessível + 7 anos de Android",
      "pros": [
        "Chip Exynos 2500 (3 nm) + 7 anos de atualizações oficiais",
        "Câmera tripla com zoom óptico 3x, IP68 e recarga sem fio",
        "Bateria de 4.900 mAh com carregamento de 45 W"
      ],
      "cons": [
        "8 GB de RAM enquanto alguns rivais já oferecem 12 GB",
        "Recarga ainda abaixo de Xiaomi e Motorola"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 8.8,
        "ramGb": 8,
        "cameraTier": 8.6,
        "batteryMah": 4900,
        "chargeW": 45,
        "ipLevel": "ip68",
        "updateYears": 7
      },
      "specs": {
        "tela": {
          "text": "6,7\" Dynamic AMOLED 2X FHD+ • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Exynos 2500 (3 nm)",
          "num": 8.8
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB",
          "num": 256
        },
        "camera": {
          "text": "50 MP (OIS) + 12 MP UW + 8 MP tele 3x",
          "num": 50
        },
        "frontal": {
          "text": "12 MP (4K)",
          "num": 12
        },
        "bateria": {
          "text": "4.900 mAh",
          "num": 4900
        },
        "carregamento": {
          "text": "45 W com fio • 15 W sem fio",
          "num": 45
        },
        "protecao": {
          "text": "IP68 • Alumínio + Gorilla Glass Victus+",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6E • DeX"
        },
        "sistema": {
          "text": "Android 17 / One UI 9 • 7 anos de suporte",
          "num": 7
        },
        "peso": {
          "text": "204 g",
          "num": 204
        }
      }
    },
    {
      "id": "iphone-16e",
      "cat": "celulares",
      "brand": "Apple",
      "name": "Apple iPhone 16e (128GB)",
      "year": 2025,
      "tier": "intermediario-premium",
      "exactModel": [
        "iphone 16e"
      ],
      "price": 3035.08,
      "store": "Shopee / Amazon",
      "priceDate": "16/12/2026",
      "shopeeQuery": "Apple iPhone 16e 128GB",
      "img": "img/capas/capa-iphone-17e-vs-iphone-16e.jpg",
      "articleUrl": "/artigo-iphone-17e-vs-iphone-16e",
      "tag": "iPhone novo mais racional",
      "pros": [
        "Chip Apple A18 (3 nm) com Apple Intelligence e anos de iOS",
        "Ótima autonomia (até 26h de vídeo oficial) com USB-C",
        "Menor preço para entrar no ecossistema Apple com aparelho novo"
      ],
      "cons": [
        "Tela OLED de 60 Hz com notch tradicional",
        "Câmera traseira única (sem ultrawide) e sem MagSafe"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": false,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 60,
        "socTier": 9,
        "ramGb": 8,
        "cameraTier": 7.7,
        "batteryMah": 4005,
        "batteryBonus": 1,
        "chargeW": 20,
        "ipLevel": "ip68",
        "updateYears": 6
      },
      "specs": {
        "tela": {
          "text": "6,1\" Super Retina XDR OLED • 60 Hz",
          "num": 60
        },
        "processador": {
          "text": "Apple A18 (3 nm) • Modem C1",
          "num": 9
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "128 GB",
          "num": 128
        },
        "camera": {
          "text": "48 MP Fusion (OIS • zoom 2x óptico)",
          "num": 48
        },
        "frontal": {
          "text": "12 MP TrueDepth (4K)",
          "num": 12
        },
        "bateria": {
          "text": "Até 26h vídeo (~4.005 mAh)",
          "num": 4005
        },
        "carregamento": {
          "text": "20 W com fio • 7,5 W Qi (sem MagSafe)",
          "num": 20
        },
        "protecao": {
          "text": "IP68 • Ceramic Shield",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6 • USB-C"
        },
        "sistema": {
          "text": "iOS • ~6+ anos de atualizações",
          "num": 6
        },
        "peso": {
          "text": "167 g",
          "num": 167
        }
      }
    },
    {
      "id": "galaxy-s25",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy S25 (256GB)",
      "year": 2025,
      "tier": "intermediario-premium",
      "exactModel": [
        "galaxy s25"
      ],
      "price": 3299,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy S25 256GB",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "Compacto 6,2\" + Snapdragon 8 Elite",
      "pros": [
        "Snapdragon 8 Elite + 12 GB de RAM em corpo ultracompacto de 162 g",
        "Tela Dynamic AMOLED 2X LTPO 120 Hz + conjunto triplo com zoom 3x",
        "7 anos de atualizações de Android e segurança"
      ],
      "cons": [
        "Bateria compacta de 4.000 mAh e recarga de 25 W",
        "Sem carregador na caixa"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 9.5,
        "ramGb": 12,
        "cameraTier": 8.9,
        "batteryMah": 4000,
        "chargeW": 25,
        "ipLevel": "ip68",
        "updateYears": 7
      },
      "specs": {
        "tela": {
          "text": "6,2\" Dynamic AMOLED 2X LTPO • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Snapdragon 8 Elite for Galaxy (3 nm)",
          "num": 9.5
        },
        "ram": {
          "text": "12 GB",
          "num": 12
        },
        "armazenamento": {
          "text": "256 GB (UFS 4.0)",
          "num": 256
        },
        "camera": {
          "text": "50 MP (OIS) + 12 MP UW + 10 MP tele 3x",
          "num": 50
        },
        "frontal": {
          "text": "12 MP (4K 60fps)",
          "num": 12
        },
        "bateria": {
          "text": "4.000 mAh",
          "num": 4000
        },
        "carregamento": {
          "text": "25 W com fio • 15 W sem fio",
          "num": 25
        },
        "protecao": {
          "text": "IP68 • Armor Aluminum + Victus 2",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 7 • DeX"
        },
        "sistema": {
          "text": "Android 15 • 7 anos de atualizações",
          "num": 7
        },
        "peso": {
          "text": "162 g",
          "num": 162
        }
      }
    },
    {
      "id": "poco-f8-pro",
      "cat": "celulares",
      "brand": "Xiaomi",
      "name": "Xiaomi POCO F8 Pro 5G (256GB)",
      "year": 2026,
      "tier": "intermediario-premium",
      "exactModel": [
        "f8 pro"
      ],
      "price": 3699,
      "store": "Guia MDC",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Xiaomi POCO F8 Pro 5G",
      "img": "img/capas/capa-poco-x8-vs-f8-2027.jpg",
      "articleUrl": "/artigo-poco-x8-pro-vs-poco-f8-pro",
      "tag": "Flagship killer: 8 Elite + Tele 2,5x + 100W",
      "pros": [
        "Snapdragon 8 Elite (3 nm) + acabamento em alumínio e vidro + som Bose",
        "Bateria de 6.210 mAh com recarga de 100 W e leitor ultrassônico",
        "Ganha câmera teleobjetiva de 50 MP (2,5x) + IP68"
      ],
      "cons": [
        "Sem carregamento sem fio",
        "Disponibilidade e garantia variam conforme importação"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "1.5k",
        "hz": 120,
        "socTier": 9.5,
        "ramGb": 12,
        "cameraTier": 8.6,
        "batteryMah": 6210,
        "chargeW": 100,
        "ipLevel": "ip68",
        "updateYears": 4
      },
      "specs": {
        "tela": {
          "text": "6,59\" AMOLED 1.5K • 120 Hz (3.500 nits)",
          "num": 120
        },
        "processador": {
          "text": "Snapdragon 8 Elite (3 nm)",
          "num": 9.5
        },
        "ram": {
          "text": "12 GB LPDDR5X",
          "num": 12
        },
        "armazenamento": {
          "text": "256 GB ou 512 GB (UFS 4.1)",
          "num": 256
        },
        "camera": {
          "text": "50 MP (OIS) + 50 MP tele 2,5x + 8 MP UW",
          "num": 50
        },
        "frontal": {
          "text": "20 MP",
          "num": 20
        },
        "bateria": {
          "text": "6.210 mAh",
          "num": 6210
        },
        "carregamento": {
          "text": "100 W com fio (reversa 22,5 W)",
          "num": 100
        },
        "protecao": {
          "text": "IP68 • Alumínio + vidro",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 7 • Som Bose"
        },
        "sistema": {
          "text": "Android 16 / HyperOS 3 • até 4 anos",
          "num": 4
        },
        "peso": {
          "text": "199 g",
          "num": 199
        }
      }
    },
    {
      "id": "iphone-15",
      "cat": "celulares",
      "brand": "Apple",
      "name": "Apple iPhone 15 (128GB)",
      "year": 2023,
      "tier": "intermediario-premium",
      "exactModel": [
        "iphone 15"
      ],
      "price": 3699,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Apple iPhone 15 128GB",
      "img": "img/iphone_15.png",
      "articleUrl": "/celulares",
      "tag": "Dynamic Island + Dupla câmera + MagSafe",
      "pros": [
        "Câmera dupla (48 MP + 12 MP ultrawide), Dynamic Island e MagSafe",
        "Ótima gravação de vídeo em 4K HDR e USB-C",
        "Alta liquidez de revenda e longo suporte iOS"
      ],
      "cons": [
        "Tela de 60 Hz e sem Apple Intelligence (chip A16)",
        "Carregamento mais lento que concorrentes Android"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": false,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 60,
        "socTier": 8.4,
        "ramGb": 6,
        "cameraTier": 8.3,
        "batteryMah": 3349,
        "batteryBonus": 0.9,
        "chargeW": 20,
        "ipLevel": "ip68",
        "updateYears": 5
      },
      "specs": {
        "tela": {
          "text": "6,1\" Super Retina XDR OLED • 60 Hz",
          "num": 60
        },
        "processador": {
          "text": "Apple A16 Bionic (4 nm)",
          "num": 8.4
        },
        "ram": {
          "text": "6 GB",
          "num": 6
        },
        "armazenamento": {
          "text": "128 GB",
          "num": 128
        },
        "camera": {
          "text": "48 MP (OIS) + 12 MP ultrawide",
          "num": 48
        },
        "frontal": {
          "text": "12 MP TrueDepth (4K 60fps)",
          "num": 12
        },
        "bateria": {
          "text": "Até 20h vídeo (~3.349 mAh)",
          "num": 3349
        },
        "carregamento": {
          "text": "20 W com fio • 15 W MagSafe",
          "num": 20
        },
        "protecao": {
          "text": "IP68 • Ceramic Shield",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6 • USB-C"
        },
        "sistema": {
          "text": "iOS • ~5+ anos de atualizações",
          "num": 5
        },
        "peso": {
          "text": "171 g",
          "num": 171
        }
      }
    },
    {
      "id": "galaxy-s26",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy S26 (256GB)",
      "year": 2026,
      "tier": "topo",
      "exactModel": [
        "galaxy s26"
      ],
      "price": 3999,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy S26 256GB",
      "img": "img/capas/capa-galaxy-s27-vs-s26.jpg",
      "articleUrl": "/artigo-galaxy-s27-ou-s26",
      "tag": "Topo compacto 2026 • 6,3\" • 167 g",
      "pros": [
        "Tela Dynamic AMOLED 2X de 6,3\" LTPO 120 Hz em corpo super leve (167 g)",
        "Bateria evoluída para 4.300 mAh + Galaxy AI + 7 anos de Android",
        "Conjunto triplo versátil com teleobjetiva de zoom óptico 3x"
      ],
      "cons": [
        "Recarga ainda mais modesta que chineses topo de linha",
        "Sem slot para cartão microSD"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 9.8,
        "ramGb": 12,
        "cameraTier": 9.1,
        "batteryMah": 4300,
        "chargeW": 25,
        "ipLevel": "ip68",
        "updateYears": 7
      },
      "specs": {
        "tela": {
          "text": "6,3\" Dynamic AMOLED 2X FHD+ • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Snapdragon 8 Gen 5 / Exynos 2600",
          "num": 9.8
        },
        "ram": {
          "text": "12 GB",
          "num": 12
        },
        "armazenamento": {
          "text": "256 GB ou 512 GB",
          "num": 256
        },
        "camera": {
          "text": "50 MP (OIS) + 12 MP UW + 10 MP tele 3x",
          "num": 50
        },
        "frontal": {
          "text": "12 MP (4K 60fps)",
          "num": 12
        },
        "bateria": {
          "text": "4.300 mAh",
          "num": 4300
        },
        "carregamento": {
          "text": "25 W com fio • 15 W sem fio",
          "num": 25
        },
        "protecao": {
          "text": "IP68 • Armor Aluminum + Victus 2",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 7 • DeX"
        },
        "sistema": {
          "text": "Android 16 / One UI • 7 anos de suporte",
          "num": 7
        },
        "peso": {
          "text": "167 g",
          "num": 167
        }
      }
    },
    {
      "id": "iphone-17e",
      "cat": "celulares",
      "brand": "Apple",
      "name": "Apple iPhone 17e (256GB)",
      "year": 2026,
      "tier": "topo",
      "exactModel": [
        "iphone 17e"
      ],
      "price": 4499.1,
      "store": "Amazon Brasil",
      "priceDate": "16/12/2026",
      "shopeeQuery": "Apple iPhone 17e 256GB",
      "img": "img/capas/capa-iphone-17e-vs-iphone-16e.jpg",
      "articleUrl": "/artigo-iphone-17e-vs-iphone-16e",
      "tag": "Chip A19 + 256 GB + MagSafe",
      "pros": [
        "Já parte de 256 GB com chip Apple A19 (3 nm) e modem C1X",
        "Ganhou MagSafe nativo (Qi2 até 15 W) mantendo 26h de vídeo",
        "Excelente longevidade de atualizações iOS"
      ],
      "cons": [
        "Continua com tela de 60 Hz e notch tradicional",
        "Câmera traseira única (sem ultrawide dedicada)"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": false,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 60,
        "socTier": 9.5,
        "ramGb": 8,
        "cameraTier": 8,
        "batteryMah": 4050,
        "batteryBonus": 1.1,
        "chargeW": 25,
        "ipLevel": "ip68",
        "updateYears": 7
      },
      "specs": {
        "tela": {
          "text": "6,1\" Super Retina XDR OLED • 60 Hz",
          "num": 60
        },
        "processador": {
          "text": "Apple A19 (3 nm) • Modem C1X",
          "num": 9.5
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB ou 512 GB",
          "num": 256
        },
        "camera": {
          "text": "48 MP Fusion (OIS • zoom 2x óptico)",
          "num": 48
        },
        "frontal": {
          "text": "12 MP TrueDepth (4K)",
          "num": 12
        },
        "bateria": {
          "text": "Até 26h vídeo (~4.050 mAh)",
          "num": 4050
        },
        "carregamento": {
          "text": "25 W com fio • 15 W MagSafe / Qi2",
          "num": 25
        },
        "protecao": {
          "text": "IP68 • Ceramic Shield",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6 • USB-C"
        },
        "sistema": {
          "text": "iOS • ~7 anos de atualizações",
          "num": 7
        },
        "peso": {
          "text": "167 g",
          "num": 167
        }
      }
    },
    {
      "id": "iphone-16",
      "cat": "celulares",
      "brand": "Apple",
      "name": "Apple iPhone 16 (128GB)",
      "year": 2024,
      "tier": "topo",
      "exactModel": [
        "iphone 16"
      ],
      "price": 5299.99,
      "store": "Shopee",
      "priceDate": "09/12/2026",
      "shopeeQuery": "Apple iPhone 16 128GB",
      "img": "img/capas/capa-iphone-comparativo.jpg",
      "articleUrl": "/artigo-iphone-16-ou-iphone-17",
      "tag": "Chip A18 + Ultrawide + Controle da Câmera",
      "pros": [
        "Câmera dupla completa (48 MP + 12 MP ultrawide macro) e vídeo espacial",
        "Chip A18 com Apple Intelligence, Dynamic Island e MagSafe",
        "Botão de Ação + Controle da Câmera físico"
      ],
      "cons": [
        "Tela ainda limitada a 60 Hz",
        "Versão base de 128 GB aperta frente ao iPhone 17 de 256 GB"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": false,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 60,
        "socTier": 9.1,
        "ramGb": 8,
        "cameraTier": 8.6,
        "batteryMah": 3561,
        "batteryBonus": 1,
        "chargeW": 25,
        "ipLevel": "ip68",
        "updateYears": 6
      },
      "specs": {
        "tela": {
          "text": "6,1\" Super Retina XDR OLED • 60 Hz (2.000 nits)",
          "num": 60
        },
        "processador": {
          "text": "Apple A18 (3 nm)",
          "num": 9.1
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "128 GB",
          "num": 128
        },
        "camera": {
          "text": "48 MP Fusion (OIS) + 12 MP ultrawide",
          "num": 48
        },
        "frontal": {
          "text": "12 MP TrueDepth (4K 60fps)",
          "num": 12
        },
        "bateria": {
          "text": "Até 22h vídeo (~3.561 mAh)",
          "num": 3561
        },
        "carregamento": {
          "text": "25 W com fio • 25 W MagSafe / Qi2",
          "num": 25
        },
        "protecao": {
          "text": "IP68 • Ceramic Shield",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 7 • USB-C"
        },
        "sistema": {
          "text": "iOS • ~6+ anos de atualizações",
          "num": 6
        },
        "peso": {
          "text": "170 g",
          "num": 170
        }
      }
    },
    {
      "id": "iphone-17",
      "cat": "celulares",
      "brand": "Apple",
      "name": "Apple iPhone 17 (256GB)",
      "year": 2025,
      "tier": "topo",
      "exactModel": [
        "iphone 17"
      ],
      "price": 6506.9,
      "store": "Shopee",
      "priceDate": "09/12/2026",
      "shopeeQuery": "Apple iPhone 17 256GB",
      "img": "img/capas/capa-iphone-comparativo.jpg",
      "articleUrl": "/artigo-iphone-16-ou-iphone-17",
      "tag": "Finalmente 120 Hz + 256 GB + 30h vídeo",
      "pros": [
        "Tela ProMotion de 120 Hz com Tela Sempre Ativa e 3.000 nits",
        "Dupla câmera de 48 MP + nova frontal de 18 MP Center Stage",
        "256 GB de base, chip A19 e autonomia de até 30h de vídeo"
      ],
      "cons": [
        "Sem lente teleobjetiva dedicada (exclusiva da linha Pro)",
        "Preço elevado no Brasil"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "1.5k",
        "hz": 120,
        "socTier": 9.6,
        "ramGb": 8,
        "cameraTier": 9.2,
        "batteryMah": 3692,
        "batteryBonus": 1.6,
        "chargeW": 35,
        "ipLevel": "ip68",
        "updateYears": 7
      },
      "specs": {
        "tela": {
          "text": "6,3\" Super Retina XDR ProMotion • 120 Hz (3.000 nits)",
          "num": 120
        },
        "processador": {
          "text": "Apple A19 (3 nm)",
          "num": 9.6
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB ou 512 GB",
          "num": 256
        },
        "camera": {
          "text": "48 MP Fusion (OIS) + 48 MP ultrawide",
          "num": 48
        },
        "frontal": {
          "text": "18 MP Center Stage (4K 60fps)",
          "num": 18
        },
        "bateria": {
          "text": "Até 30h vídeo (~3.692 mAh)",
          "num": 3692
        },
        "carregamento": {
          "text": "~50% em 20 min • 25 W MagSafe / Qi2",
          "num": 35
        },
        "protecao": {
          "text": "IP68 • Ceramic Shield 2",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 7 • USB-C"
        },
        "sistema": {
          "text": "iOS • ~7 anos de atualizações",
          "num": 7
        },
        "peso": {
          "text": "177 g",
          "num": 177
        }
      }
    },
    {
      "id": "galaxy-s26-ultra",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy S26 Ultra (256GB)",
      "year": 2026,
      "tier": "topo",
      "exactModel": [
        "s26 ultra"
      ],
      "price": 7499,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy S26 Ultra 256GB",
      "img": null,
      "articleUrl": "/artigo-galaxy-s27-ou-s26",
      "tag": "Flagship máximo: 200 MP + S Pen + 6,9\"",
      "pros": [
        "Tela QHD+ Dynamic AMOLED 2X de 6,9\" 120 Hz + S Pen integrada",
        "Câmera quádrupla (200 MP + 50 MP UW + tele 3x + periscópio 50 MP 5x)",
        "Snapdragon 8 Gen 5, recarga rápida e 7 anos de atualizações"
      ],
      "cons": [
        "Grande e pesado (214 g) para uso com uma mão",
        "Investimento alto — vale esperar promoções"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "qhd",
        "hz": 120,
        "socTier": 10,
        "ramGb": 12,
        "cameraTier": 9.9,
        "batteryMah": 5000,
        "chargeW": 60,
        "ipLevel": "ip68",
        "updateYears": 7
      },
      "specs": {
        "tela": {
          "text": "6,9\" Dynamic AMOLED 2X QHD+ • 120 Hz • S Pen",
          "num": 120
        },
        "processador": {
          "text": "Snapdragon 8 Gen 5 for Galaxy",
          "num": 10
        },
        "ram": {
          "text": "12 GB",
          "num": 12
        },
        "armazenamento": {
          "text": "256 GB, 512 GB ou 1 TB",
          "num": 256
        },
        "camera": {
          "text": "200 MP + 50 MP UW + 10 MP 3x + 50 MP 5x",
          "num": 200
        },
        "frontal": {
          "text": "12 MP (4K 60fps)",
          "num": 12
        },
        "bateria": {
          "text": "5.000 mAh",
          "num": 5000
        },
        "carregamento": {
          "text": "60 W com fio • 25 W sem fio",
          "num": 60
        },
        "protecao": {
          "text": "IP68 • Estrutura premium + vidro antirreflexo",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 7 • UWB • DeX"
        },
        "sistema": {
          "text": "Android 16 / One UI • 7 anos de suporte",
          "num": 7
        },
        "peso": {
          "text": "214 g",
          "num": 214
        }
      }
    },
    {
      "id": "iphone-17-pro",
      "cat": "celulares",
      "brand": "Apple",
      "name": "Apple iPhone 17 Pro (256GB)",
      "year": 2025,
      "tier": "topo",
      "exactModel": [
        "iphone 17 pro"
      ],
      "price": 9299,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Apple iPhone 17 Pro 256GB",
      "img": null,
      "articleUrl": "/artigo-iphone-16-ou-iphone-17",
      "tag": "A19 Pro + Tripla 48 MP + Vídeo Pro",
      "pros": [
        "Chip Apple A19 Pro + sistema triplo de 48 MP com teleobjetiva Pro",
        "Referência mundial em gravação de vídeo profissional (ProRes / Log)",
        "Tela 6,3\" ProMotion 120 Hz compacta com alto brilho e autonomia Pro"
      ],
      "cons": [
        "Um dos maiores preços do mercado brasileiro",
        "Para a maioria dos usuários, o iPhone 17 padrão entrega quase tudo por menos"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "1.5k",
        "hz": 120,
        "socTier": 10,
        "ramGb": 12,
        "cameraTier": 9.8,
        "batteryMah": 4000,
        "batteryBonus": 1.6,
        "chargeW": 40,
        "ipLevel": "ip68",
        "updateYears": 7
      },
      "specs": {
        "tela": {
          "text": "6,3\" Super Retina XDR ProMotion • 120 Hz (3.000 nits)",
          "num": 120
        },
        "processador": {
          "text": "Apple A19 Pro (3 nm)",
          "num": 10
        },
        "ram": {
          "text": "12 GB",
          "num": 12
        },
        "armazenamento": {
          "text": "256 GB, 512 GB ou 1 TB",
          "num": 256
        },
        "camera": {
          "text": "48 MP Fusion + 48 MP UW + 48 MP Tele Pro",
          "num": 48
        },
        "frontal": {
          "text": "18 MP Center Stage (4K 60fps)",
          "num": 18
        },
        "bateria": {
          "text": "Até 33h vídeo (~4.000 mAh)",
          "num": 4000
        },
        "carregamento": {
          "text": "40 W com fio • 25 W MagSafe / Qi2",
          "num": 40
        },
        "protecao": {
          "text": "IP68 • Alumínio unibody + Ceramic Shield 2",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 7 • USB 3"
        },
        "sistema": {
          "text": "iOS • ~7 anos de atualizações",
          "num": 7
        },
        "peso": {
          "text": "204 g",
          "num": 204
        }
      }
    },
    {
      "id": "redmi-14c",
      "cat": "celulares",
      "brand": "Xiaomi",
      "name": "Xiaomi Redmi 14C (256GB)",
      "year": 2024,
      "tier": "entrada",
      "exactModel": [
        "14c"
      ],
      "price": 789,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Xiaomi Redmi 14C 256GB",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "256 GB + 120 Hz abaixo de R$ 850",
      "pros": [
        "Preço muito baixo já com 256 GB de armazenamento e microSD",
        "Tela grande de 6,88\" com taxa de 120 Hz",
        "Bateria de 5.160 mAh para uso básico prolongado"
      ],
      "cons": [
        "Apenas 4G, tela HD+ e carregamento de 18 W",
        "Desempenho básico indicado só para redes sociais e mensageiros"
      ],
      "flags": {
        "has5g": false,
        "hasNfc": false,
        "hasIp68": false,
        "hasOled": false,
        "has120hz": true,
        "hasOis": false,
        "hasWireless": false,
        "hasMicroSd": true,
        "hasEsim": false
      },
      "scoreInputs": {
        "panelType": "lcd",
        "resTier": "hd",
        "hz": 120,
        "socTier": 3.9,
        "ramGb": 4,
        "cameraTier": 4.6,
        "batteryMah": 5160,
        "chargeW": 18,
        "ipLevel": "none",
        "updateYears": 2
      },
      "specs": {
        "tela": {
          "text": "6,88\" IPS LCD HD+ • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Helio G81-Ultra (12 nm)",
          "num": 3.9
        },
        "ram": {
          "text": "4 GB ou 8 GB",
          "num": 4
        },
        "armazenamento": {
          "text": "256 GB (expansível microSD)",
          "num": 256
        },
        "camera": {
          "text": "50 MP AI + auxiliar",
          "num": 50
        },
        "frontal": {
          "text": "13 MP",
          "num": 13
        },
        "bateria": {
          "text": "5.160 mAh",
          "num": 5160
        },
        "carregamento": {
          "text": "18 W com fio",
          "num": 18
        },
        "protecao": {
          "text": "Sem certificação IP oficial",
          "num": 0
        },
        "conectividade": {
          "text": "4G • Wi-Fi 5 • P2 3,5 mm • microSD"
        },
        "sistema": {
          "text": "Android 14 / HyperOS • ~2 anos",
          "num": 2
        },
        "peso": {
          "text": "204 g",
          "num": 204
        }
      }
    },
    {
      "id": "galaxy-m35-5g",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy M35 5G (256GB)",
      "year": 2024,
      "tier": "intermediario",
      "exactModel": [
        "m35"
      ],
      "price": 1349,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy M35 5G 256GB",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "Campeão de bateria: 6.000 mAh + AMOLED",
      "pros": [
        "Bateria gigante de 6.000 mAh com ótima autonomia real",
        "Tela Super AMOLED 120 Hz + som estéreo + câmera 50 MP (OIS)",
        "256 GB, NFC, 5G e 4 atualizações de Android"
      ],
      "cons": [
        "Mais grosso e pesado (222 g) por causa da bateria",
        "Sem certificação IP oficial contra água"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": false,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": true,
        "hasEsim": false
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 5.9,
        "ramGb": 8,
        "cameraTier": 6.4,
        "batteryMah": 6000,
        "chargeW": 25,
        "ipLevel": "none",
        "updateYears": 4
      },
      "specs": {
        "tela": {
          "text": "6,6\" Super AMOLED FHD+ • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Exynos 1380 (5 nm)",
          "num": 5.9
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB (expansível microSD)",
          "num": 256
        },
        "camera": {
          "text": "50 MP (OIS) + 8 MP UW + 2 MP macro",
          "num": 50
        },
        "frontal": {
          "text": "13 MP (4K)",
          "num": 13
        },
        "bateria": {
          "text": "6.000 mAh",
          "num": 6000
        },
        "carregamento": {
          "text": "25 W com fio",
          "num": 25
        },
        "protecao": {
          "text": "Gorilla Glass Victus+ (sem IP)",
          "num": 0
        },
        "conectividade": {
          "text": "5G • NFC • Wi-Fi 6 • microSD"
        },
        "sistema": {
          "text": "Android 14 • 4 gerações de Android",
          "num": 4
        },
        "peso": {
          "text": "222 g",
          "num": 222
        }
      }
    },
    {
      "id": "edge-50-neo",
      "cat": "celulares",
      "brand": "Motorola",
      "name": "Motorola Edge 50 Neo 5G (256GB)",
      "year": 2024,
      "tier": "intermediario",
      "exactModel": [
        "edge 50 neo"
      ],
      "price": 1799,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Motorola Edge 50 Neo 256GB",
      "img": "img/moto_edge_50.png",
      "articleUrl": "/celulares",
      "tag": "Compacto 6,4\" + Zoom 3x + 5 anos Android",
      "pros": [
        "Compacto e leve (171 g) com tela plana LTPO pOLED 1.5K de 120 Hz",
        "Traz lente teleobjetiva 3x, IP68, 68 W com fio e 15 W sem fio",
        "5 atualizações de Android (ponto fora da curva na Motorola)"
      ],
      "cons": [
        "Bateria de 4.310 mAh menor que celulares maiores",
        "Sem entrada para cartão microSD"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "1.5k",
        "hz": 120,
        "socTier": 6.8,
        "ramGb": 8,
        "cameraTier": 8,
        "batteryMah": 4310,
        "chargeW": 68,
        "ipLevel": "ip68",
        "updateYears": 5
      },
      "specs": {
        "tela": {
          "text": "6,4\" pOLED LTPO 1.5K • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Dimensity 7300 (4 nm)",
          "num": 6.8
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB",
          "num": 256
        },
        "camera": {
          "text": "50 MP Sony LYT-700C (OIS) + 13 MP UW + 10 MP tele 3x",
          "num": 50
        },
        "frontal": {
          "text": "32 MP (4K)",
          "num": 32
        },
        "bateria": {
          "text": "4.310 mAh",
          "num": 4310
        },
        "carregamento": {
          "text": "68 W com fio • 15 W sem fio",
          "num": 68
        },
        "protecao": {
          "text": "IP68 + MIL-STD-810H • Gorilla Glass 3",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6E"
        },
        "sistema": {
          "text": "Android 14 • 5 atualizações de Android",
          "num": 5
        },
        "peso": {
          "text": "171 g",
          "num": 171
        }
      }
    },
    {
      "id": "galaxy-s24-fe",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy S24 FE (256GB)",
      "year": 2024,
      "tier": "intermediario-premium",
      "exactModel": [
        "s24 fe"
      ],
      "price": 2499,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy S24 FE 256GB",
      "img": null,
      "articleUrl": "/celulares",
      "tag": "Galaxy AI + Zoom 3x + 7 anos Android",
      "pros": [
        "Exynos 2400e entrega ótimo desempenho com Galaxy AI completo",
        "Teleobjetiva 3x, IP68, Samsung DeX e recarga sem fio",
        "7 anos de atualizações por bem menos que a linha S principal"
      ],
      "cons": [
        "Recarga limitada a 25 W e bateria de 4.700 mAh",
        "8 GB de RAM na versão brasileira"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "fhd",
        "hz": 120,
        "socTier": 8.4,
        "ramGb": 8,
        "cameraTier": 8.4,
        "batteryMah": 4700,
        "chargeW": 25,
        "ipLevel": "ip68",
        "updateYears": 7
      },
      "specs": {
        "tela": {
          "text": "6,7\" Dynamic AMOLED 2X FHD+ • 120 Hz",
          "num": 120
        },
        "processador": {
          "text": "Exynos 2400e (4 nm)",
          "num": 8.4
        },
        "ram": {
          "text": "8 GB",
          "num": 8
        },
        "armazenamento": {
          "text": "256 GB",
          "num": 256
        },
        "camera": {
          "text": "50 MP (OIS) + 12 MP UW + 8 MP tele 3x",
          "num": 50
        },
        "frontal": {
          "text": "10 MP (4K)",
          "num": 10
        },
        "bateria": {
          "text": "4.700 mAh",
          "num": 4700
        },
        "carregamento": {
          "text": "25 W com fio • 15 W sem fio",
          "num": 25
        },
        "protecao": {
          "text": "IP68 • Alumínio + Gorilla Glass Victus+",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 6E • DeX"
        },
        "sistema": {
          "text": "Android 14 • 7 anos de atualizações",
          "num": 7
        },
        "peso": {
          "text": "213 g",
          "num": 213
        }
      }
    },
    {
      "id": "poco-x8-pro-max",
      "cat": "celulares",
      "brand": "Xiaomi",
      "name": "Xiaomi POCO X8 Pro Max 5G (256GB)",
      "year": 2026,
      "tier": "intermediario-premium",
      "exactModel": [
        "x8 pro max"
      ],
      "price": 3099,
      "store": "Guia MDC",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Xiaomi POCO X8 Pro Max 5G",
      "img": "img/capas/capa-poco-x8-vs-f8-2027.jpg",
      "articleUrl": "/artigo-poco-x8-pro-vs-poco-f8-pro",
      "tag": "Bateria recorde: 8.500 mAh + 100W",
      "pros": [
        "Bateria absurda de 8.500 mAh com recarga de 100 W e reversa de 27 W",
        "Dimensity 9500s (3 nm) de altíssimo nível para jogos pesados",
        "Tela grande de 6,83\" AMOLED 1.5K 120 Hz (3.500 nits) + IP68/IP69K"
      ],
      "cons": [
        "Pesado (218 g) e grande para bolsos apertados",
        "Conjunto de câmeras traseiras focado no básico (50 MP + 8 MP UW)"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": false,
        "hasMicroSd": false,
        "hasEsim": false
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "1.5k",
        "hz": 120,
        "socTier": 9.4,
        "ramGb": 12,
        "cameraTier": 7.6,
        "batteryMah": 8500,
        "chargeW": 100,
        "ipLevel": "ip69",
        "updateYears": 4
      },
      "specs": {
        "tela": {
          "text": "6,83\" AMOLED 1.5K • 120 Hz (3.500 nits)",
          "num": 120
        },
        "processador": {
          "text": "Dimensity 9500s (3 nm)",
          "num": 9.4
        },
        "ram": {
          "text": "12 GB LPDDR5X",
          "num": 12
        },
        "armazenamento": {
          "text": "256 GB ou 512 GB (UFS 4.1)",
          "num": 256
        },
        "camera": {
          "text": "50 MP (OIS) + 8 MP ultrawide",
          "num": 50
        },
        "frontal": {
          "text": "20 MP",
          "num": 20
        },
        "bateria": {
          "text": "8.500 mAh",
          "num": 8500
        },
        "carregamento": {
          "text": "100 W com fio (reversa 27 W)",
          "num": 100
        },
        "protecao": {
          "text": "IP68 / IP69K • Gorilla Glass 7i",
          "num": 69
        },
        "conectividade": {
          "text": "5G • NFC • Wi-Fi 7 • IR Blaster"
        },
        "sistema": {
          "text": "Android 16 / HyperOS 3 • até 4 anos",
          "num": 4
        },
        "peso": {
          "text": "218 g",
          "num": 218
        }
      }
    },
    {
      "id": "galaxy-s25-ultra",
      "cat": "celulares",
      "brand": "Samsung",
      "name": "Samsung Galaxy S25 Ultra (256GB)",
      "year": 2025,
      "tier": "topo",
      "exactModel": [
        "s25 ultra"
      ],
      "price": 5599,
      "store": "Faixa de mercado",
      "priceDate": "Dez/2026",
      "shopeeQuery": "Smartphone Samsung Galaxy S25 Ultra 256GB",
      "img": null,
      "articleUrl": "/artigo-galaxy-s27-ou-s26",
      "tag": "Ultra com ótimo desconto frente ao S26 Ultra",
      "pros": [
        "Snapdragon 8 Elite + 200 MP + zoom óptico 3x e 5x + S Pen",
        "Tela antirreflexo QHD+ 6,9\" 120 Hz com corpo em titânio",
        "Custa bem menos que o S26 Ultra mantendo quase todo o pacote"
      ],
      "cons": [
        "Recarga com fio de 45 W (menor que o S26 Ultra de 60 W)",
        "Aparelho grande (218 g)"
      ],
      "flags": {
        "has5g": true,
        "hasNfc": true,
        "hasIp68": true,
        "hasOled": true,
        "has120hz": true,
        "hasOis": true,
        "hasWireless": true,
        "hasMicroSd": false,
        "hasEsim": true
      },
      "scoreInputs": {
        "panelType": "oled",
        "resTier": "qhd",
        "hz": 120,
        "socTier": 9.7,
        "ramGb": 12,
        "cameraTier": 9.7,
        "batteryMah": 5000,
        "chargeW": 45,
        "ipLevel": "ip68",
        "updateYears": 7
      },
      "specs": {
        "tela": {
          "text": "6,9\" Dynamic AMOLED 2X QHD+ • 120 Hz • S Pen",
          "num": 120
        },
        "processador": {
          "text": "Snapdragon 8 Elite for Galaxy (3 nm)",
          "num": 9.7
        },
        "ram": {
          "text": "12 GB",
          "num": 12
        },
        "armazenamento": {
          "text": "256 GB, 512 GB ou 1 TB",
          "num": 256
        },
        "camera": {
          "text": "200 MP + 50 MP UW + 10 MP 3x + 50 MP 5x",
          "num": 200
        },
        "frontal": {
          "text": "12 MP (4K 60fps)",
          "num": 12
        },
        "bateria": {
          "text": "5.000 mAh",
          "num": 5000
        },
        "carregamento": {
          "text": "45 W com fio • 15 W sem fio",
          "num": 45
        },
        "protecao": {
          "text": "IP68 • Titânio + Gorilla Armor 2",
          "num": 68
        },
        "conectividade": {
          "text": "5G • NFC • eSIM • Wi-Fi 7 • UWB • DeX"
        },
        "sistema": {
          "text": "Android 15 • 7 anos de atualizações",
          "num": 7
        },
        "peso": {
          "text": "218 g",
          "num": 218
        }
      }
    }
  ]
};
  if (typeof module !== "undefined" && module.exports) {
    module.exports = DATA;
  }
  if (root) {
    root.MDC_CELULARES_CATALOG = DATA;
  }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
