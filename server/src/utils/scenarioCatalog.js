export const DEFAULT_ASSETS = [
  {
    assetSymbol: 'FD_SECURE',
    assetName: 'Fixed-Deposit Learning Example',
    assetType: 'fixed_deposit',
    currentMarketPrice: 100,
    description: 'Learning-only virtual fixed-deposit example modeled at 6.5% p.a.; not a current bank or Post Office rate or a recommendation.',
  },
  {
    assetSymbol: 'GOLD_DIGITAL',
    assetName: 'Sovereign Digital Gold',
    assetType: 'gold',
    currentMarketPrice: 500,
    description: 'Moderate-risk simulated precious metal. Protects against inflation.',
  },
  {
    assetSymbol: 'NIFTY_INDEX',
    assetName: 'Nifty 50 Index Mutual Fund',
    assetType: 'mutual_fund',
    currentMarketPrice: 250,
    description: 'Diversified top 50 Indian companies. Long-term wealth creation with market volatility.',
  },
  {
    assetSymbol: 'TRIBAL_HANDICRAFTS',
    assetName: 'Araku Valley Agro & Handicrafts Cooperative',
    assetType: 'stock',
    currentMarketPrice: 150,
    description: 'High-growth simulated tribal cooperative supporting local organic coffee and handicrafts.',
  },
];

export const DEFAULT_SCENARIOS = [
  {
    scenarioId: 'BICYCLE_REPAIR',
    title: {
      en: 'Bicycle Breakdown on the Way to Araku School',
      te: 'అరకు పాఠశాలకు వెళ్లే మార్గంలో సైకిల్ మరమ్మత్తు',
    },
    description: {
      en: 'Your bicycle chain and tire broke while traveling from Chintapalli to school. Repairing it requires ₹400.',
      te: 'చింతపల్లి నుండి పాఠశాలకు వెళ్లే మార్గంలో మీ సైకిల్ చైన్ మరియు టైర్ పాడైపోయాయి. దాని బాగు చేయించడానికి ₹400 అవసరం.',
    },
    category: 'emergency',
    triggerMonth: 1,
    isPublished: true,
    options: [
      {
        optionId: 'OPT_EMERGENCY_CASH',
        title: {
          en: 'Pay ₹400 from Emergency Cash Savings',
          te: 'అత్యవసర పొదుపు నగదు నుండి ₹400 చెల్లించండి',
        },
        consequence: {
          en: 'You fixed the bicycle immediately, arrived at school on time, and avoided taking high-interest loans.',
          te: 'మీరు వెంటనే సైకిల్‌ను బాగు చేయించారు, సరైన సమయానికి పాఠశాలకు చేరుకున్నారు మరియు అప్పులు తీసుకోకుండా నివారించారు.',
        },
        financialImpact: -400,
        knowledgePoints: 50,
        isOptimalChoice: true,
        learningReview: {
          en: 'Optimal Choice: An emergency fund protects you from debt when sudden small problems occur.',
          te: 'సరైన నిర్ణయం: చిన్న అత్యవసర సమస్యలు వచ్చినప్పుడు అత్యవసర నిధి మిమ్మల్ని అప్పుల బారిన పడకుండా కాపాడుతుంది.',
        },
      },
      {
        optionId: 'OPT_INFORMAL_LOAN',
        title: {
          en: 'Borrow ₹600 from an Informal Moneylender with High Interest',
          te: 'వడ్డీ వ్యాపారి నుండి అధిక వడ్డీతో ₹600 అప్పు తీసుకోండి',
        },
        consequence: {
          en: 'The bicycle is fixed, but you incurred ₹600 debt with hefty monthly interest payments.',
          te: 'సైకిల్ బాగుపడింది, కానీ అధిక వడ్డీతో కూడిన ₹600 అప్పు మీపై పడింది.',
        },
        financialImpact: -600,
        knowledgePoints: 10,
        isOptimalChoice: false,
        learningReview: {
          en: 'Caution: Unregulated informal loans charge dangerous interest that can trap students in debt.',
          te: 'హెచ్చరిక: నియంత్రణ లేని అప్పులు విద్యార్థులను రుణ ఊబిలోకి నెట్టే ప్రమాదం ఉంది.',
        },
      },
      {
        optionId: 'OPT_WALK_LONG',
        title: {
          en: 'Walk 8 km Every Day and Save the Money',
          te: 'రోజూ 8 కిలోమీటర్లు నడిచి డబ్బు ఆదా చేయండి',
        },
        consequence: {
          en: 'You saved cash, but exhaustion caused you to fall behind in your studies and arrive late.',
          te: 'మీరు నగదు ఆదా చేశారు, కానీ అలసట వల్ల చదువులో వెనుకబడి తరగతులకు ఆలస్యంగా హాజరయ్యారు.',
        },
        financialImpact: 0,
        knowledgePoints: 20,
        isOptimalChoice: false,
        learningReview: {
          en: 'Trade-off: Saving money is vital, but preserving health and education time is equally crucial.',
          te: 'ఆలోచన: డబ్బు ఆదా చేయడం ముఖ్యమే, కానీ ఆరోగ్యం మరియు సమయాన్ని కాపాడుకోవడం కూడా అంతే ముఖ్యం.',
        },
      },
    ],
  },
  {
    scenarioId: 'MEDICAL_EMERGENCY',
    title: {
      en: 'Unexpected Family Medical Expense',
      te: 'అనుకోని కుటుంబ వైద్య ఖర్చులు',
    },
    description: {
      en: 'A family member suddenly fell ill. Essential medicines and tests cost ₹1,200.',
      te: 'కుటుంబంలో ఒకరు అకస్మాత్తుగా అనారోగ్యానికి గురయ్యారు. మందులు మరియు పరీక్షలకు ₹1,200 ఖర్చు అవుతుంది.',
    },
    category: 'emergency',
    triggerMonth: 2,
    isPublished: true,
    options: [
      {
        optionId: 'OPT_USE_EMERGENCY_FUND',
        title: {
          en: 'Pay ₹1,200 using Emergency Savings + Govt Healthcare Scheme',
          te: 'అత్యవసర పొదుపు మరియు ప్రభుత్వ ఆరోగ్య పథకం ద్వారా ₹1,200 చెల్లించండి',
        },
        consequence: {
          en: 'Medical needs were promptly handled without distress or financial hardship.',
          te: 'ఆర్థిక ఇబ్బందులు లేకుండా వైద్య అవసరాలు తక్షణమే పరిష్కరించబడ్డాయి.',
        },
        financialImpact: -1200,
        knowledgePoints: 60,
        isOptimalChoice: true,
        learningReview: {
          en: 'Optimal Choice: Health emergencies must be covered through emergency cushions and insurance rather than selling assets.',
          te: 'సరైన నిర్ణయం: వైద్య ఖర్చులను ఆస్తులు అమ్మకుండా అత్యవసర నిధి ద్వారా ఎదుర్కోవాలి.',
        },
      },
      {
        optionId: 'OPT_SELL_ASSETS_PANIC',
        title: {
          en: 'Panic-sell Long-Term Investment Assets at a Loss',
          te: 'దీర్ఘకాలిక పెట్టుబడులను నష్టంతో అత్యవసరంగా అమ్మేయండి',
        },
        consequence: {
          en: 'You covered the bill, but liquidated your long-term wealth prematurely.',
          te: 'మీరు బిల్లు చెల్లించారు, కానీ మీ దీర్ఘకాలిక పెట్టుబడిని నష్టంతో పోగొట్టుకున్నారు.',
        },
        financialImpact: -1500,
        knowledgePoints: 25,
        isOptimalChoice: false,
        learningReview: {
          en: 'Insight: Keep dedicated emergency cash so you never need to sell growth investments during downturns.',
          te: 'పాఠం: అత్యవసర నిధిని వేరుగా ఉంచడం వల్ల దీర్ఘకాలిక పెట్టుబడులను నష్టంతో అమ్మాల్సిన అవసరం రాదు.',
        },
      },
    ],
  },
  {
    scenarioId: 'SCHOLARSHIP_SAVINGS',
    title: {
      en: 'ITDA Tribal Merit Scholarship Received (₹2,000)',
      te: 'ITDA గిరిజన మెరిట్ స్కాలర్‌షిప్ లభించింది (₹2,000)',
    },
    description: {
      en: 'You achieved top marks in financial literacy and received a ₹2,000 government scholarship bonus!',
      te: 'మీరు ఆర్థిక అక్షరాస్యతలో ఉత్తమ మార్కులు సాధించి ₹2,000 ప్రభుత్వ స్కాలర్‌షిప్ బోనస్ పొందారు!',
    },
    category: 'opportunity',
    triggerMonth: 3,
    isPublished: true,
    options: [
      {
        optionId: 'OPT_INVEST_AND_SAVE',
        title: {
          en: 'Invest ₹1,500 in Fixed Deposit and allocate ₹500 to Bicycle Savings Goal',
          te: 'ఫిక్స్‌డ్ డిపాజిట్‌లో ₹1,500 పెట్టుబడి పెట్టి, సైకిల్ పొదుపు లక్ష్యానికి ₹500 కేటాయించండి',
        },
        consequence: {
          en: 'You boosted your long-term wealth and made progress toward your personal goal!',
          te: 'మీరు మీ భవిష్యత్ సంపదను పెంచుకున్నారు మరియు సైకిల్ కొనుగోలు లక్ష్యానికి చేరువయ్యారు!',
        },
        financialImpact: 2000,
        knowledgePoints: 75,
        isOptimalChoice: true,
        learningReview: {
          en: 'Optimal Choice: Windfalls and bonuses should be saved or invested rather than splurged on impulse.',
          te: 'సరైన నిర్ణయం: బోనస్ డబ్బు వచ్చినప్పుడు వెంటనే ఖర్చు చేయకుండా పొదుపు లేదా పెట్టుబడి చేయాలి.',
        },
      },
      {
        optionId: 'OPT_SPLURGE_PARTY',
        title: {
          en: 'Spend all ₹2,000 on celebration, snacks, and expensive clothes',
          te: 'మొత్తం ₹2,000 వినోదం, చిరుతిళ్లు మరియు ఖరీదైన బట్టలపై ఖర్చు చేయండి',
        },
        consequence: {
          en: 'You enjoyed the moment, but have ₹0 left for your future needs.',
          te: 'ఆ క్షణానికి ఆనందం పొందారు, కానీ భవిష్యత్తు కోసం ఒక్క రూపాయి కూడా మిగల్లేదు.',
        },
        financialImpact: 0,
        knowledgePoints: 15,
        isOptimalChoice: false,
        learningReview: {
          en: 'Caution: Instant gratification depletes resources needed for long-term independence.',
          te: 'హెచ్చరిక: తాత్కాలిక సంతోషం కోసం ఖర్చు చేస్తే భవిష్యత్ అభివృద్ధికి ఆటంకం కలుగుతుంది.',
        },
      },
    ],
  },
];
