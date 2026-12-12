import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { savePdfToIndexedDB, getPdfFromIndexedDB, removePdfFromIndexedDB } from '../utils/pdfStorage';

const DataContext = createContext();

// Seed initial data for 12 Core Services as requested in prompt
const INITIAL_SERVICES = [
  {
    id: "serv-1",
    slug: "fire-fighting-systems",
    title_ar: "أنظمة إطفاء الحريق",
    title_en: "Fire Fighting Systems",
    short_desc_ar: "توريد وتركيب وصيانة أجهزة وأنظمة إطفاء الحريق بمختلف أنواعها المائية والغازية والفوم.",
    short_desc_en: "Supply, installation, and maintenance of all fire fighting systems (Water, Gas, Foam, Kitchens).",
    icon_name: "Flame",
    image_url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80",
    features_ar: [
      "أنظمة إطفاء مائية ومضخات معتمدة متطورة",
      "شبكات رش آلي (Fire Sprinklers) ورشاشات طوارئ",
      "أنظمة الإطفاء الغازي النظيف (FM200, CO2, Novec)",
      "أنظمة إطفاء خطوط المطابخ المطابقة للاشتراطات",
      "صناديق الحريق ومحبس الحريق وشبكات التغذية"
    ],
    features_en: [
      "Advanced certified water fire pumps & piping networks",
      "Automatic Sprinkler Systems",
      "Clean Agent Gas Extinguishing Systems (FM200, CO2, Novec)",
      "Kitchen Hood Suppression Systems compliant with Civil Defense",
      "Fire Hose Cabinets & Hydrants"
    ],
    systems_ar: ["Fire Sprinklers", "FM200 Gas", "CO2 Systems", "Foam Systems", "Kitchen Hood Systems", "Fire Hose Cabinets"],
    systems_en: ["Fire Sprinklers", "FM200 Gas", "CO2 Systems", "Foam Systems", "Kitchen Hood Systems", "Fire Hose Cabinets"],
    is_active: true,
    sort_order: 1
  },
  {
    id: "serv-2",
    slug: "fire-alarm-systems",
    title_ar: "أنظمة إنذار الحريق",
    title_en: "Fire Alarm Systems",
    short_desc_ar: "توريد وتركيب وصيانة أحدث لوحات وأنظمة إنذار الحريق العادية والمعنونة مع كواشف الأدخنة والحرارة.",
    short_desc_en: "Design, installation, and testing of Conventional & Addressable Fire Alarm Control Systems.",
    icon_name: "BellRing",
    image_url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80",
    features_ar: [
      "لوحات إنذار معنونة (Addressable Fire Alarm Panels)",
      "لوحات إنذار عادية (Conventional Systems)",
      "كواشف أدخنة حرارية وضوئية متطورة High Sensitivity",
      "كاسر زجاجي وأجراس وسارينات إنذار عالية الصوت",
      "ربط مباشر مع لوحات التحكم الرئيسية والربط المبكر"
    ],
    features_en: [
      "Addressable Control Panels",
      "Conventional Control Panels",
      "High Sensitivity Smoke & Heat Detectors",
      "Manual Call Points & Alarm Strobes/Sounders",
      "Central Monitoring Integration"
    ],
    systems_ar: ["Addressable Panels", "Conventional Panels", "Smoke Detectors", "Heat Detectors", "Manual Call Points", "Strobes & Sounders"],
    systems_en: ["Addressable Panels", "Conventional Panels", "Smoke Detectors", "Heat Detectors", "Manual Call Points", "Strobes & Sounders"],
    is_active: true,
    sort_order: 2
  },
  {
    id: "serv-3",
    slug: "occupational-safety",
    title_ar: "السلامة المهنية ومعدات الحماية",
    title_en: "Occupational Safety & PPE",
    short_desc_ar: "توريد وصيانة أجهزة ومعدات السلامة المهنية، معدات الحماية الشخصية PPE واللوحات الإرشادية.",
    short_desc_en: "Provision of Personal Protective Equipment (PPE), safety signages, and emergency safety devices.",
    icon_name: "ShieldCheck",
    image_url: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1000&q=80",
    features_ar: [
      "معدات الحماية الشخصية PPE للعمالة والمهندسين",
      "لوحات إرشادية وعلامات تحذير مضاءة وعاكسة",
      "أطقم الإسعافات الأولية ومعدات الطوارئ للمواقع",
      "أجهزة قياس وتسريب الغازات والمعدات الوقائية"
    ],
    features_en: [
      "Complete range of Personal Protective Equipment (PPE)",
      "Reflective & Illuminated Safety Signages",
      "Emergency First Aid & Safety Kits",
      "Gas Detection Equipment & Protective Gear"
    ],
    systems_ar: ["Personal Safety Gear", "Emergency Signage", "First Aid Kits", "Gas Detectors"],
    systems_en: ["Personal Safety Gear", "Emergency Signage", "First Aid Kits", "Gas Detectors"],
    is_active: true,
    sort_order: 3
  },
  {
    id: "serv-4",
    slug: "elevators-maintenance",
    title_ar: "صيانة المصاعد الكهربائية",
    title_en: "Elevators Maintenance",
    short_desc_ar: "صيانة المصاعد الكهربائية والهيدروليكية، الفحص الدوري، معالجة الأعطال والدعم الفني السريع.",
    short_desc_en: "Comprehensive periodic maintenance, troubleshooting, and safety inspections for elevators.",
    icon_name: "ArrowUpDown",
    image_url: "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?auto=format&fit=crop&w=1000&q=80",
    features_ar: [
      "صيانة دورية وقائية لمصاعد الركاب والبضائع",
      "فحص واختبار وسائل الأمان وفرامل الطوارئ",
      "معالجة أعطال الكروت ولوحات التحكم الرئيسية",
      "خدمة طوارئ ودعم فني سريع على مدار الساعة"
    ],
    features_en: [
      "Preventive maintenance for passenger & freight elevators",
      "Safety gear & emergency brake testing",
      "Control board repairs & modernization",
      "24/7 Rapid Emergency Support"
    ],
    systems_ar: ["Passenger Elevators", "Freight Elevators", "Control Boards", "Preventive Maintenance"],
    systems_en: ["Passenger Elevators", "Freight Elevators", "Control Boards", "Preventive Maintenance"],
    is_active: true,
    sort_order: 4
  },
  {
    id: "serv-5",
    slug: "security-cctv-systems",
    title_ar: "الأنظمة الأمنية والمراقبة (CCTV)",
    title_en: "Security & CCTV Systems",
    short_desc_ar: "توريد وتركيب وصيانة كاميرات المراقبة التلفزيونية، أنظمة التحكم بالدخول، وبصمة الحضور والانصراف.",
    short_desc_en: "Turnkey IP/HD CCTV surveillance, Access Control, and Biometric attendance management.",
    icon_name: "Camera",
    image_url: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=1000&q=80",
    features_ar: [
      "كاميرات مراقبة عالية الدقة IP & 4K رؤية ليلية",
      "أنظمة التحكم بالدخول للمباني والمنشآت Access Control",
      "أنظمة بصمة الحضور والوجه والانصراف للموظفين",
      "خوادم التخزين NVR/DVR والتسجيل الآمن الممتد"
    ],
    features_en: [
      "High Definition IP & 4K CCTV Cameras with Night Vision",
      "Enterprise Access Control Systems",
      "Biometric & Facial Recognition Time Attendance",
      "Enterprise NVR Storage & Video Analytics"
    ],
    systems_ar: ["IP CCTV Cameras", "Access Control", "Biometric Attendance", "NVR & Video Storage"],
    systems_en: ["IP CCTV Cameras", "Access Control", "Biometric Attendance", "NVR & Video Storage"],
    is_active: true,
    sort_order: 5
  },
  {
    id: "serv-6",
    slug: "intrusion-alarm-systems",
    title_ar: "أنظمة الإنذار ضد السرقة",
    title_en: "Intrusion Alarm Systems",
    short_desc_ar: "توريد وتركيب أنظمة حماية المباني ضد التسلل والسرقة مع كواشف الحركة وحساسات الأبواب والنوافذ.",
    short_desc_en: "Advanced intrusion alarms, motion detectors, door sensors, and perimeter protection.",
    icon_name: "ShieldAlert",
    image_url: "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=1000&q=80",
    features_ar: [
      "حساسات الحركة بالأشعة تحت الحمراء PIR Motion Sensors",
      "حساسات فتح الأبواب والكسر الزجاجي Glass Break Detectors",
      "لوحات تحكم ذكية ترسل تنبيهات فورية للجوال والمركز",
      "سارينات وصافرات إنذار عالية الشدة خارجية وداخلية"
    ],
    features_en: [
      "PIR Infrared Motion Detectors",
      "Door Contacts & Glass Break Sensors",
      "Smart alarm panels with GSM/Mobile instant alerts",
      "High-decibel indoor & outdoor sirens"
    ],
    systems_ar: ["PIR Motion Sensors", "Glass Break Sensors", "Smart Alarm Panels", "GSM Alert Modules"],
    systems_en: ["PIR Motion Sensors", "Glass Break Sensors", "Smart Alarm Panels", "GSM Alert Modules"],
    is_active: true,
    sort_order: 6
  },
  {
    id: "serv-7",
    slug: "it-networking-infrastructure",
    title_ar: "تقنية المعلومات والشبكات",
    title_en: "IT & Networking Infrastructure",
    short_desc_ar: "تأسيس البنية التحتية للشبكات، الكوابل المهيكلة، السيرفرات، وأجهزة اللاسلكي Wi-Fi للمنشآت.",
    short_desc_en: "Network infrastructure, structured cabling, Wi-Fi deployment, switches, and server racks.",
    icon_name: "Network",
    image_url: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1000&q=80",
    features_ar: [
      "تأسيس تمديدات الكوابل المهيكلة Structured Cabling (Cat6, Fiber)",
      "تركيب السويتشات والموجهات وزوايا السيرفرات Rack Cabinets",
      "تجهيز شبكات Wi-Fi الموحدة للمباني والشركات",
      "حلول جدران الحماية والأمان الشبكي Enterprise Routers"
    ],
    features_en: [
      "Structured Fiber & Copper Cabling (Cat6/Cat6A/Fiber)",
      "Server Racks, Switches & Routers installation",
      "Enterprise Unified Wi-Fi Infrastructure",
      "Network Firewalls & Cybersecurity Routers"
    ],
    systems_ar: ["Structured Cabling", "Enterprise Wi-Fi", "Core Switches & Racks", "Fiber Optics"],
    systems_en: ["Structured Cabling", "Enterprise Wi-Fi", "Core Switches & Racks", "Fiber Optics"],
    is_active: true,
    sort_order: 7
  },
  {
    id: "serv-8",
    slug: "audio-public-address-systems",
    title_ar: "الأنظمة الصوتية ومخاطبة الجمهور",
    title_en: "Audio & Public Address Systems",
    short_desc_ar: "توريد وتركيب الأنظمة الصوتية للمباني والمجالس وغرف المؤتمرات وأنظمة مخاطبة الجمهور في الطوارئ.",
    short_desc_en: "Public Address (PA) systems, background music, conference room audio, and evacuation audio.",
    icon_name: "Volume2",
    image_url: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1000&q=80",
    features_ar: [
      "أنظمة النداء الصوتي ومخاطبة الجمهور Public Address",
      "أنظمة الصوت في قاعات المؤتمرات والاجتماعات",
      "سماعات السقف والمباني المضادة للعوامل الجوية",
      "الربط مع نظام الإخلاء الصوتي عند الطوارئ الصوتية"
    ],
    features_en: [
      "Public Address (PA) & Voice Evacuation Systems",
      "Conference & Boardroom Audio setups",
      "Ceiling, Wall & Weatherproof speakers",
      "Emergency Evacuation Audio Integration"
    ],
    systems_ar: ["PA Systems", "Conference Audio", "Ceiling Speakers", "Voice Evacuation"],
    systems_en: ["PA Systems", "Conference Audio", "Ceiling Speakers", "Voice Evacuation"],
    is_active: true,
    sort_order: 8
  },
  {
    id: "serv-9",
    slug: "engineering-drawings-reports",
    title_ar: "المخططات والتقارير الهندسية",
    title_en: "Engineering Drawings & Reports",
    short_desc_ar: "إعداد واعتماد مخططات السلامة ومكافحة الحريق والتقارير الفنية للمباني والمنشآت لدى الدفاع المدني.",
    short_desc_en: "Preparation and Civil Defense approval of Safety Drawings, Fire Protection Plans, and Technical Reports.",
    icon_name: "FileCheck",
    image_url: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1000&q=80",
    features_ar: [
      "تصميم المخططات الهندسية لأنظمة السلامة والحريق AutoCad",
      "إعداد التقارير الفنية للمباني السكنية والتجارية والصناعية",
      "اعتماد المخططات رسمياً من الجهات المختصة والدفاع المدني",
      "دراسة وحسابات الأحمال ومضخات الحريق والهيدروليك"
    ],
    features_en: [
      "AutoCAD Safety & Fire Fighting Drawings design",
      "Technical Engineering Reports for all facility types",
      "Official Civil Defense accreditation & approvals",
      "Hydraulic calculations for fire pump systems"
    ],
    systems_ar: ["Fire Fighting AutoCAD Drawings", "Civil Defense Approval", "Technical Reports", "Hydraulic Calculations"],
    systems_en: ["Fire Fighting AutoCAD Drawings", "Civil Defense Approval", "Technical Reports", "Hydraulic Calculations"],
    is_active: true,
    sort_order: 9
  },
  {
    id: "serv-10",
    slug: "evacuation-plans",
    title_ar: "خطط الإخلاء ومسارات الطوارئ",
    title_en: "Evacuation Plans & Routes",
    short_desc_ar: "تصميم واعتماد مخططات الإخلاء ومسارات الهروب ونقاط التجمع للمصانع والمباني السكنية والتجارية.",
    short_desc_en: "Design & certification of Emergency Evacuation Plans, Escape Routes, and Assembly Points.",
    icon_name: "Signpost",
    image_url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80",
    features_ar: [
      "رسم وتصميم مخططات الإخلاء المضيئة ومخارج الطوارئ",
      "تحديد نقاط التجمع ومسارات الهروب الآمنة بدقة",
      "خطط الإخلاء الافتراضية والتدريبية للعمالة والموظفين",
      "لوحات الاكريليك المضاءة المعلقة للطباعة والجداريات"
    ],
    features_en: [
      "Design of Photoluminescent Emergency Evacuation maps",
      "Clear marking of Emergency Exits & Assembly Points",
      "Evacuation procedures documentation & protocols",
      "High quality acrylic wall signage printing"
    ],
    systems_ar: ["Emergency Evacuation Maps", "Assembly Point Markings", "Exit Signage", "Safety Signage Boards"],
    systems_en: ["Emergency Evacuation Maps", "Assembly Point Markings", "Exit Signage", "Safety Signage Boards"],
    is_active: true,
    sort_order: 10
  },
  {
    id: "serv-11",
    slug: "licenses-maintenance-contracts",
    title_ar: "التراخيص وعقود الصيانة الدوريّة",
    title_en: "Licenses & Maintenance Contracts",
    short_desc_ar: "إصدار شهادات السلامة المعتمدة، إبرام عقود الصيانة السنوية ومتابعة تراخيص الدفاع المدني.",
    short_desc_en: "Issuance of certified safety compliance documents, annual maintenance contracts, and Civil Defense licenses.",
    icon_name: "FileText",
    image_url: "https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1000&q=80",
    features_ar: [
      "عقود صيانة أنظمة سلامة سنوية معتمدة للدفاع المدني",
      "إصدار شهادات إنجاز وكفاءة سلامة فورية",
      "متابعة وإنهاء إجراءات إصدار وتجديد رخصة سلامة المنشأة",
      "زيارات تفقدية وصيانة دورية شهرياً أو ربع سنوياً"
    ],
    features_en: [
      "Annual Civil Defense approved Maintenance Contracts",
      "Issuance of Safety Compliance Certificates",
      "Civil Defense license issuance & renewal assistance",
      "Scheduled monthly/quarterly maintenance inspections"
    ],
    systems_ar: ["Annual Safety Contracts", "Civil Defense Certificates", "Periodic Inspections", "License Renewal"],
    systems_en: ["Annual Safety Contracts", "Civil Defense Certificates", "Periodic Inspections", "License Renewal"],
    is_active: true,
    sort_order: 11
  },
  {
    id: "serv-12",
    slug: "engineering-consulting",
    title_ar: "الاستشارات الهندسية والفنية",
    title_en: "Engineering & Safety Consulting",
    short_desc_ar: "تقديم الاستشارات الفنية والهندسية في مجال مكافحة الحريق، السلامة، والأنظمة الأمنية للمشاريع.",
    short_desc_en: "Expert engineering consultation, code compliance reviews, and project supervision.",
    icon_name: "Compass",
    image_url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=80",
    features_ar: [
      "استشارات مراجعة كود البناء السعودي والكود العالمي NFPA",
      "تقييم وتحليل مخاطر الحريق والسلامة في المنشآت",
      "الإشراف الهندسي على أعمال التأسيس والتنفيذ بالمواقع",
      "تقديم حلول هندسية واقتصادية متكاملة لتقليل التكاليف"
    ],
    features_en: [
      "SBC & NFPA code compliance consulting",
      "Risk assessment & fire hazard analysis",
      "On-site engineering supervision & inspection",
      "Cost-effective technical recommendations"
    ],
    systems_ar: ["NFPA Code Review", "Risk Assessment", "Engineering Supervision", "Technical Advisory"],
    systems_en: ["NFPA Code Review", "Risk Assessment", "Engineering Supervision", "Technical Advisory"],
    is_active: true,
    sort_order: 12
  }
];

// Initial Projects Portfolio
const INITIAL_PROJECTS = [
  {
    id: "proj-1",
    slug: "riyadh-towers",
    title_ar: "مشروع إطفاء وإنذار — أبراج الرياض",
    title_en: "Riyadh Towers Fire & Safety Project",
    category_id: "fire-fighting-systems",
    client_name_ar: "شركة التطوير العقاري",
    client_name_en: "Real Estate Development Co.",
    location_ar: "حي العليا، الرياض",
    location_en: "Olaya Dist, Riyadh",
    year: "2025",
    status_ar: "مكتمل وتسليم نهائي",
    status_en: "Completed & Handed Over",
    description_ar: "تنفيذ وتوريد وتركيب كامل أنظمة مكافحة الحريق المائية والمضخات ومباني المراقبة CCTV والإنذار المعنون لبرج تجاري مكون من 28 طابقاً مع اعتماد كافة المخططات لدى الدفاع المدني.",
    description_en: "Turnkey fire protection system, addressable fire alarm, CCTV security, and Civil Defense approvals for a 28-story commercial tower.",
    image_url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80"
    ],
    services_used: ["إطفاء", "كاميرات", "إنذار حريق"],
    is_featured: true,
    is_published: true,
    sort_order: 1
  },
  {
    id: "proj-2",
    slug: "petrochemical-plants",
    title_ar: "أنظمة السلامة والإطفاء — مصانع بتروكيماويات",
    title_en: "Petrochemical Plant Safety Systems",
    category_id: "occupational-safety",
    client_name_ar: "مجموعة الصناعات البتروكيماوية",
    client_name_en: "Petrochemical Industries Group",
    location_ar: "المدينة الصناعية، الجبيل",
    location_en: "Industrial City, Jubail",
    year: "2024",
    status_ar: "مكتمل",
    status_en: "Completed",
    description_ar: "تجهيز مستودعات ومصانع المجمع بنظام الإطفاء الغازي FM200 وأنظمة إنذار السرقة، وتطوير خطط الإخلاء ومعدات السلامة المهنية الشاملة.",
    description_en: "Equipping warehouses with FM200 gas suppression, intrusion detection systems, PPE gear, and emergency evacuation maps.",
    image_url: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80"
    ],
    services_used: ["إطفاء", "سلامة", "شبكات"],
    is_featured: true,
    is_published: true,
    sort_order: 2
  },
  {
    id: "proj-3",
    slug: "dammam-medical-center",
    title_ar: "مراقبة وشبكات — المركز الطبي التخصصي",
    title_en: "Dammam Medical CCTV & Network Project",
    category_id: "security-cctv-systems",
    client_name_ar: "مجموعة الرعاية الطبية",
    client_name_en: "Medical Care Group",
    location_ar: "الدمام، المنطقة الشرقية",
    location_en: "Dammam, Eastern Province",
    year: "2025",
    status_ar: "مكتمل",
    status_en: "Completed",
    description_ar: "تأسيس البنية التحتية لشبكة المعلومات للكوابل الضوئية، تركيب 180 كاميرا مراقبة دقيقة، وأنظمة النداء الصوتي ومخاطبة الجمهور للمستشفى.",
    description_en: "Structured fiber networking, installation of 180 high-def CCTV cameras, access control, and Public Address sound systems.",
    image_url: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1200&q=80"
    ],
    services_used: ["كاميرات", "شبكات", "أنظمة صوتية"],
    is_featured: true,
    is_published: true,
    sort_order: 3
  },
  {
    id: "proj-4",
    slug: "khobar-residential-complex",
    title_ar: "مجمع الأبراج السكنية — الخبر",
    title_en: "Khobar Luxury Residential Complex",
    category_id: "elevators-maintenance",
    client_name_ar: "شركة الإعمار الذهبي",
    client_name_en: "Golden Emaar Co.",
    location_ar: "حي الكورنيش، الخبر",
    location_en: "Corniche Dist, Khobar",
    year: "2024",
    status_ar: "عقد صيانة مستمر",
    status_en: "Active Maintenance Contract",
    description_ar: "تحديث وصيانة 12 مصعداً كهربائياً، وتركيب أنظمة إنذار الحريق التلقائي والتأكد من استيفاء متطلبات الدفاع المدني والتراخيص.",
    description_en: "Overhaul & annual maintenance for 12 elevators, coupled with fire alarm installation and safety compliance licensing.",
    image_url: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80"
    ],
    services_used: ["مصاعد", "إطفاء", "عقود صيانة"],
    is_featured: false,
    is_published: true,
    sort_order: 4
  }
];

// Initial Clients List
const INITIAL_CLIENTS = [
  { id: "c-1", name_ar: "أرامكو السعودية", name_en: "Saudi Aramco", logo_url: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=300&q=80", category: "Energy & Oil", is_active: true, sort_order: 1 },
  { id: "c-2", name_ar: "سابك - SABIC", name_en: "SABIC", logo_url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=300&q=80", category: "Industrial", is_active: true, sort_order: 2 },
  { id: "c-3", name_ar: "وزارة الداخلية - الدفاع المدني", name_en: "Ministry of Interior", logo_url: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=300&q=80", category: "Government", is_active: true, sort_order: 3 },
  { id: "c-4", name_ar: "مجموعة المطورين العقاريين", name_en: "Real Estate Developers", logo_url: "https://images.unsplash.com/photo-1554469384-e58fac16e23a?auto=format&fit=crop&w=300&q=80", category: "Development", is_active: true, sort_order: 4 },
  { id: "c-5", name_ar: "شركة المقاولات الوطنية", name_en: "National Contracting Co.", logo_url: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=300&q=80", category: "Contracting", is_active: true, sort_order: 5 }
];

// Initial Accreditations & Official Certificates (الاعتمادات والتراخيص الرسمية)
export const INITIAL_CERTIFICATES = [
  // 1. Industrial Security & Civil Defense (الأمن الصناعي والدفاع المدني)
  {
    id: "cert-1",
    category: "security_defense",
    title_ar: "ترخيص الهيئة العليا للأمن الصناعي - أنظمة الإطفاء",
    title_en: "HCIS License - Firefighting Systems Installation & Maintenance",
    authority_ar: "وزارة الداخلية - الهيئة العليا للأمن الصناعي",
    authority_en: "Ministry of Interior - High Commission for Industrial Security (HCIS)",
    license_no: "240211105648",
    badge_ar: "HCIS أمن صناعي",
    badge_en: "HCIS Accredited",
    badge_color: "red",
    image_url: "/certificates/cert_hcis_firefighting.jpg",
    featured: true,
    sort_order: 1
  },
  {
    id: "cert-2",
    category: "security_defense",
    title_ar: "ترخيص الهيئة العليا للأمن الصناعي - أنظمة إنذار الحريق",
    title_en: "HCIS License - Fire Alarm Systems Installation & Maintenance",
    authority_ar: "وزارة الداخلية - الهيئة العليا للأمن الصناعي",
    authority_en: "Ministry of Interior - High Commission for Industrial Security (HCIS)",
    license_no: "240221105470",
    badge_ar: "HCIS أمن صناعي",
    badge_en: "HCIS Accredited",
    badge_color: "red",
    image_url: "/certificates/cert_hcis_firealarm.jpg",
    featured: true,
    sort_order: 2
  },
  {
    id: "cert-3",
    category: "security_defense",
    title_ar: "ترخيص الهيئة العليا للأمن الصناعي - الأجهزة والأنظمة الأمنية",
    title_en: "SAIS License - Integrated Security & Surveillance Systems",
    authority_ar: "الهيئة العليا للأمن الصناعي (SAIS)",
    authority_en: "Supreme Authority for Industrial Security (SAIS)",
    license_no: "24506115108",
    badge_ar: "SAIS أمني",
    badge_en: "SAIS Security",
    badge_color: "purple",
    image_url: "/certificates/cert_sais_security.jpg",
    featured: true,
    sort_order: 3
  },
  {
    id: "cert-4",
    category: "security_defense",
    title_ar: "ترخيص مزاولة نشاط السلامة والإطفاء - منصة سلامة",
    title_en: "Civil Defense Practice License - Salamah Platform",
    authority_ar: "المديرية العامة للدفاع المدني السعودي",
    authority_en: "General Directorate of Saudi Civil Defense",
    license_no: "100000392",
    badge_ar: "الدفاع المدني - سلامة",
    badge_en: "Civil Defense Salamah",
    badge_color: "emerald",
    image_url: "/certificates/cert_salamah_defense.jpg",
    featured: true,
    sort_order: 4
  },

  // 2. International ISO Standards (شهادات الآيزو العالمية)
  {
    id: "cert-5",
    category: "iso",
    title_ar: "شهادة نظام إدارة السلامة والصحة المهنية ISO 45001:2018",
    title_en: "ISO 45001:2018 - Occupational Health & Safety Management System",
    authority_ar: "منظمة QRO الدولية للاعتماد / عضو IAF و EGAC",
    authority_en: "QRO Certification / IAF & EGAC Multilateral Recognition",
    license_no: "305025051418HS",
    badge_ar: "ISO 45001:2018",
    badge_en: "ISO 45001:2018",
    badge_color: "blue",
    image_url: "/certificates/cert_iso_45001.jpg",
    featured: true,
    sort_order: 5
  },
  {
    id: "cert-6",
    category: "iso",
    title_ar: "شهادة نظام إدارة الجودة العالمية ISO 9001:2015",
    title_en: "ISO 9001:2015 - Quality Management System",
    authority_ar: "منظمة QRO الدولية للاعتماد / عضو IAF و EGAC",
    authority_en: "QRO Certification / IAF & EGAC Multilateral Recognition",
    license_no: "305025051415Q",
    badge_ar: "ISO 9001:2015",
    badge_en: "ISO 9001:2015",
    badge_color: "blue",
    image_url: "/certificates/cert_iso_9001.jpg",
    featured: true,
    sort_order: 6
  },
  {
    id: "cert-7",
    category: "iso",
    title_ar: "شهادة نظام الإدارة البيئية المعتمدة ISO 14001:2015",
    title_en: "ISO 14001:2015 - Environmental Management System",
    authority_ar: "منظمة QRO الدولية للاعتماد / عضو IAF و EGAC",
    authority_en: "QRO Certification / IAF & EGAC Multilateral Recognition",
    license_no: "305025051417E",
    badge_ar: "ISO 14001:2015",
    badge_en: "ISO 14001:2015",
    badge_color: "blue",
    image_url: "/certificates/cert_iso_14001.jpg",
    featured: true,
    sort_order: 7
  },

  // 3. Corporate Authorities & Aramco (أرامكو السعودية وهيئة المقاولين)
  {
    id: "cert-8",
    category: "corporate_authorities",
    title_ar: "خطاب تسجيل وتأهيل مورد معتمد - أرامكو السعودية",
    title_en: "Saudi Aramco Approved Supplier Registration Approval Letter",
    authority_ar: "شركة الزيت العربية السعودية (أرامكو السعودية)",
    authority_en: "Saudi Arabian Oil Company (Saudi Aramco)",
    license_no: "Vendor Code: 10115978",
    badge_ar: "مورد معتمد - أرامكو",
    badge_en: "Saudi Aramco Approved",
    badge_color: "blue",
    image_url: "/certificates/cert_aramco_vendor.jpg",
    featured: true,
    sort_order: 8
  },
  {
    id: "cert-9",
    category: "corporate_authorities",
    title_ar: "شهادة الامتثال للأمن السيبراني لمعيار أرامكو (SACS-002)",
    title_en: "Cybersecurity Compliance Certificate - Saudi Aramco SACS-002 Standard",
    authority_ar: "شركة كرو السعودية (Crowe) / أرامكو السعودية",
    authority_en: "Crowe Saudi Arabia / Saudi Aramco Third Party Standard",
    license_no: "03-1560-052125-N",
    badge_ar: "أمن سيبراني أرامكو",
    badge_en: "Aramco Cybersecurity",
    badge_color: "amber",
    image_url: "/certificates/cert_aramco_cybersecurity.jpg",
    featured: true,
    sort_order: 9
  },
  {
    id: "cert-10",
    category: "corporate_authorities",
    title_ar: "شهادة عضوية مقاول معتمد - الهيئة السعودية للمقاولين",
    title_en: "Saudi Contractors Authority (SCA) - Certified Contractor Membership",
    authority_ar: "الهيئة السعودية للمقاولين (SCA)",
    authority_en: "Saudi Contractors Authority (SCA)",
    license_no: "52825287",
    badge_ar: "عضوية SCA",
    badge_en: "SCA Member",
    badge_color: "emerald",
    image_url: "/certificates/cert_sca_contractor.jpg",
    featured: true,
    sort_order: 10
  },

  // 4. Government Licenses & Commercial (التراخيص والسجلات الحكومية)
  {
    id: "cert-11",
    category: "commercial_licenses",
    title_ar: "شهادة السجل التجاري الموحد - وزارة التجارة",
    title_en: "Unified Commercial Registration Certificate - Ministry of Commerce",
    authority_ar: "وزارة التجارة - المملكة العربية السعودية",
    authority_en: "Ministry of Commerce - Kingdom of Saudi Arabia",
    license_no: "CR: 2050186811 / 7039087221",
    badge_ar: "وزارة التجارة",
    badge_en: "Ministry of Commerce",
    badge_color: "emerald",
    image_url: "/certificates/cert_cr_main.jpg",
    featured: false,
    sort_order: 11
  },
  {
    id: "cert-12",
    category: "commercial_licenses",
    title_ar: "شهادة عضوية واشتراك الغرفة التجارية بالمنطقة الشرقية",
    title_en: "Asharqia Chamber of Commerce - Membership Certificate",
    authority_ar: "غرفة الشرقية - البوابة الموحدة للغرف السعودية",
    authority_en: "Asharqia Chamber of Commerce & Industry",
    license_no: "1023019",
    badge_ar: "غرفة الشرقية",
    badge_en: "Asharqia Chamber",
    badge_color: "blue",
    image_url: "/certificates/cert_chamber_commerce.jpg",
    featured: false,
    sort_order: 12
  },
  {
    id: "cert-13",
    category: "commercial_licenses",
    title_ar: "رخصة النشاط التجاري البلدية - منصة بلدي",
    title_en: "Municipal Commercial Activity License - Balady Services",
    authority_ar: "أمانة المنطقة الشرقية - بلدية غرب الدمام",
    authority_en: "Eastern Province Municipality - West Dammam Sub-Municipality",
    license_no: "451216078052",
    badge_ar: "منصة بلدي",
    badge_en: "Balady Platform",
    badge_color: "emerald",
    image_url: "/certificates/cert_balady.jpg",
    featured: false,
    sort_order: 13
  },
  {
    id: "cert-14",
    category: "commercial_licenses",
    title_ar: "شهادة تصنيف المنشآت المعتمدة - منشآت",
    title_en: "Monsha'at SME Enterprise Classification Certificate",
    authority_ar: "الهيئة العامة للمنشآت الصغيرة والمتوسطة (منشآت)",
    authority_en: "Small and Medium Enterprises General Authority (Monsha'at)",
    license_no: "25321216427",
    badge_ar: "منشآت",
    badge_en: "Monsha'at",
    badge_color: "amber",
    image_url: "/certificates/cert_monshaat.jpg",
    featured: false,
    sort_order: 14
  },
  {
    id: "cert-15",
    category: "commercial_licenses",
    title_ar: "شهادة تسجيل ضريبة القيمة المضافة والزكاة (ZATCA)",
    title_en: "VAT & Zakat Registration Certificate - ZATCA",
    authority_ar: "هيئة الزكاة والضريبة والجمارك",
    authority_en: "Zakat, Tax and Customs Authority (ZATCA)",
    license_no: "312216835500003",
    badge_ar: "هيئة ZATCA",
    badge_en: "ZATCA",
    badge_color: "emerald",
    image_url: "/certificates/cert_zatca_tax.jpg",
    featured: false,
    sort_order: 15
  }
];

// Initial Accredited Authorities & Bodies Logos (شعارات الجهات المعتمدة)
export const INITIAL_ACCREDITATION_LOGOS = [
  {
    id: "auth-1",
    name_ar: "الهيئة العليا للأمن الصناعي (HCIS)",
    name_en: "High Commission for Industrial Security (HCIS)",
    badge_ar: "اعتماد HCIS",
    badge_en: "HCIS Approved",
    tag: "وزارة الداخلية",
    logo_url: "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=300&q=80",
    is_active: true,
    sort_order: 1
  },
  {
    id: "auth-2",
    name_ar: "المديرية العامة للدفاع المدني (سلامة)",
    name_en: "Saudi Civil Defense (Salamah)",
    badge_ar: "ترخيص سلامة",
    badge_en: "Salamah License",
    tag: "الدفاع المدني",
    logo_url: "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?auto=format&fit=crop&w=300&q=80",
    is_active: true,
    sort_order: 2
  },
  {
    id: "auth-3",
    name_ar: "أرامكو السعودية",
    name_en: "Saudi Aramco",
    badge_ar: "مورد معتمد #10115978",
    badge_en: "Approved Vendor #10115978",
    tag: "تأهيل وتوريد",
    logo_url: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=300&q=80",
    is_active: true,
    sort_order: 3
  },
  {
    id: "auth-4",
    name_ar: "شهادات الآيزو العالمية (ISO)",
    name_en: "ISO Certified (9001 · 45001 · 14001)",
    badge_ar: "ISO معتمد",
    badge_en: "ISO Certified",
    tag: "جودة وسلامة وبيئة",
    logo_url: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=300&q=80",
    is_active: true,
    sort_order: 4
  },
  {
    id: "auth-5",
    name_ar: "الهيئة السعودية للمقاولين (SCA)",
    name_en: "Saudi Contractors Authority (SCA)",
    badge_ar: "عضوية مقاول SCA",
    badge_en: "SCA Member",
    tag: "هيئة المقاولين",
    logo_url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=300&q=80",
    is_active: true,
    sort_order: 5
  },
  {
    id: "auth-6",
    name_ar: "هيئة الزكاة والضريبة والجمارك (ZATCA)",
    name_en: "Zakat, Tax and Customs Authority",
    badge_ar: "تسجيل ضريبي وزكوي",
    badge_en: "ZATCA Registered",
    tag: "مكلف نظامي",
    logo_url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=300&q=80",
    is_active: true,
    sort_order: 6
  },
  {
    id: "auth-7",
    name_ar: "وزارة التجارة",
    name_en: "Ministry of Commerce",
    badge_ar: "سجل تجاري نشط",
    badge_en: "Active Commercial Record",
    tag: "سجل موحد",
    logo_url: "https://images.unsplash.com/photo-1554469384-e58fac16e23a?auto=format&fit=crop&w=300&q=80",
    is_active: true,
    sort_order: 7
  },
  {
    id: "auth-8",
    name_ar: "منصة بلدي - أمانة الشرقية",
    name_en: "Balady Municipal Platform",
    badge_ar: "رخصة نشاط تجاري",
    badge_en: "Commercial License",
    tag: "رخصة بلدية",
    logo_url: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=300&q=80",
    is_active: true,
    sort_order: 8
  },
  {
    id: "auth-9",
    name_ar: "الهيئة العامة للمنشآت (منشآت)",
    name_en: "Monsha'at SME Authority",
    badge_ar: "تصنيف منشآت",
    badge_en: "Monsha'at Certified",
    tag: "تصنيف معتمد",
    logo_url: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=300&q=80",
    is_active: true,
    sort_order: 9
  },
  {
    id: "auth-10",
    name_ar: "الغرفة التجارية بالشرقية",
    name_en: "Asharqia Chamber of Commerce",
    badge_ar: "اشتراك الغرفة التجارية",
    badge_en: "Chamber Member",
    tag: "عضوية تجارية",
    logo_url: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=300&q=80",
    is_active: true,
    sort_order: 10
  }
];

// Initial Site Settings
const INITIAL_SETTINGS = {
  hero_title_ar: "الحلول المتكاملة للأنظمة التقنية وأنظمة السلامة في المملكة",
  hero_title_en: "Integrated Solutions for Technical Systems & Safety in the Kingdom",
  hero_subtitle_ar: "نقدم حلولاً استثنائية في أنظمة مكافحة الحريق والإنذار المبكر والسلامة المهنية والأنظمة الأمنية والمراقبة وتقنية المعلومات والمخططات الهندسية من التصميم والتوريد إلى التركيب والصيانة.",
  hero_subtitle_en: "We deliver exceptional turnkey solutions in Fire Protection, Early Warning Alarms, Occupational Safety, CCTV & Security Systems, IT Infrastructure, Audio Systems, and Certified Engineering Drawings.",
  hero_image_url: "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?auto=format&fit=crop&w=1920&q=80",
  hero_slide_1: "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?auto=format&fit=crop&w=1920&q=80",
  hero_slide_2: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1920&q=80",
  hero_slide_3: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1920&q=80",
  hero_slide_4: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1920&q=80",
  about_text_ar: "شركة تقنية الأمان الأولى المحدودة هي شركة سعودية رائدة متخصصة في تقديم أحدث الحلول والأنظمة المتكاملة لمكافحة وإطفاء الحريق، الإنذار المبكر، أجهزة السلامة، الأنظمة الأمنية والمراقبة CCTV، شبكات وتقنية المعلومات، الأنظمة الصوتية، المصاعد، واعتماد المخططات والتقارير الهندسية.",
  about_text_en: "Al-Aman Al-Awal Technology Co. Ltd. is a premier Saudi enterprise specialized in providing complete systems for Fire Fighting, Fire Alarm, Occupational Safety, Security & CCTV, IT Cabling & Networks, Audio Systems, Elevator Maintenance, and Civil Defense accredited engineering drawings.",
  about_image_url: "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?auto=format&fit=crop&w=1200&q=80",
  vision_ar: "أن نكون الخيار الأول والقيادي في المملكة العربية السعودية في تقديم حلول السلامة والتقنية والهندسة بأعلى مستويات الابتكار والموثوقية.",
  vision_en: "To be the benchmark leader in the Kingdom of Saudi Arabia for delivering safety, security, engineering, and technology solutions with unmatched reliability.",
  mission_ar: "توفير بيئة آمنة ومحمية للمنشآت والمشاريع من خلال توريد وتركيب وصيانة أحدث أنظمة الحماية والسلامة وفق المعايير الدولية والاشتراطات المحلية.",
  mission_en: "To safeguard assets and lives by engineering, supplying, installing, and maintaining state-of-the-art protection systems adhering to local and global standards.",
  phone: "+966 55 784 5724",
  phone2: "+966 13 820 7277",
  whatsapp: "+966 53 998 8289",
  email: "Info@alamantec.com",
  email2: "alamansmm@gmail.com",
  address_ar: "الدمام — طريق الجبيل الظهران السريع، مبنى 8434",
  address_en: "Dammam — Jubail Dhahran Highway, Building 8434",
  working_hours_ar: "الأحد - الخميس: 8:00 صباحاً - 5:00 مساءً",
  working_hours_en: "Sun - Thu: 8:00 AM - 5:00 PM",
  custom_logo_url: "",
  stat_years: 12,
  stat_projects: 500,
  stat_clients: 250,
  stat_services: 12,
  // Manpower Settings (controlled from Admin)
  stat_engineers: 25,
  stat_technicians: 60,
  stat_workers: 120,
  stat_supervisors: 18,
  manpower_title_ar: "الكوادر البشرية والفرق الفنية المتخصصة",
  manpower_title_en: "Specialized Technical & Engineering Manpower",
  manpower_desc_ar: "تضم شركة تقنية الأمان الأولى نخبة رائدة من المهندسين الاستشاريين والفنيين المؤهلين والعمالة المهنية المدربة وفق أعلى معايير السلامة المهنية ومواصفات الدفاع المدني السعودي لتنفيذ وإدارة أضخم المشاريع.",
  manpower_desc_en: "Al-Aman Al-Awal features a premier team of certified engineers, licensed technicians, and skilled workforce compliant with Saudi Civil Defense and OSHA standards.",
  // Organizational Structure Settings (controlled from Admin)
  org_chart_image_url: "/organizational_chart.jpg",
  org_chart_title_ar: "الهيكل التنظيمي والإداري للشركة",
  org_chart_title_en: "Company Organizational Structure",
  org_chart_desc_ar: "يعكس الهيكل التنظيمي لشركة تقنية الأمان الأولى نموذجاً إدارياً متكاملاً يتسم بالمرونة والسرعة في اتخاذ القرار وتوزيع المسؤوليات لضمان تسليم المشاريع وفق أعلى معايير الجودة والحوكمة المؤسسية.",
  org_chart_desc_en: "Our organizational structure reflects an agile, integrated corporate governance model ensuring swift decision-making and seamless project delivery to the highest industry standards.",
  tiktok_url: "https://www.tiktok.com/@first.safety.tech",
  facebook_url: "https://www.facebook.com/share/19tFof5122/",
  instagram_url: "https://www.instagram.com/alaman.tech/",
  twitter_url: "https://x.com/alamansmm",
  snapchat_url: "https://www.snapchat.com/add/alaman.tec",
  company_profile_url: "",
  company_documents_pdf_url: "/documents/company_documents.pdf",
  // Section Publishing Visibility Toggles (نشر / تعطيل الأقسام من لوحة الإدارة)
  show_hero_section: true,
  show_services_section: true,
  show_manpower_section: true,
  show_org_chart_section: true,
  show_accreditations_section: true,
  show_accreditation_logos: true,
  show_projects_section: true,
  show_clients_section: true,
  show_profile_download_section: true,
  show_quote_section: true
};

// Initial Sample Inbox Submissions
const INITIAL_INBOX = [
  {
    id: "msg-1",
    type: "quote",
    full_name: "م. عبد الله الشمري",
    company_name: "شركة الإنشاءات الكبرى",
    email: "a.shammari@constco.sa",
    phone: "0551234567",
    service_slug: "fire-fighting-systems",
    project_type: "مجمع تجاري ومكاتب",
    project_location: "الرياض - حي العارض",
    message: "نحتاج تقديم عرض سعر لمشروع مجمع تجاري بمساحة 8000 متر مربع يشمل شبكة مضخات حريق ورشاشات مائية وعقد صيانة سنوي.",
    status: "New",
    created_at: "2026-09-02T10:15:00Z"
  },
  {
    id: "msg-2",
    type: "contact",
    full_name: "سارة الفهد",
    company_name: "مستشفى الحياة التخصصي",
    email: "sara@lifehospital.sa",
    phone: "0509876543",
    service_slug: "security-cctv-systems",
    project_type: "منشأة صحية",
    project_location: "جدة",
    message: "أود الاستفسار عن إمكانية تحديث كاميرات المراقبة الحالية وترقية نظام التحكم بالدخول في المستشفى.",
    status: "Contacted",
    created_at: "2026-09-01T14:20:00Z"
  }
];

export const DataProvider = ({ children }) => {
  // Services State
  const [services, setServices] = useState(() => {
    try {
      const saved = localStorage.getItem('alaman_services_v6');
      return saved ? JSON.parse(saved) : INITIAL_SERVICES;
    } catch {
      return INITIAL_SERVICES;
    }
  });

  // Projects State
  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem('alaman_projects_v6');
      return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
    } catch {
      return INITIAL_PROJECTS;
    }
  });

  // Clients State
  const [clients, setClients] = useState(() => {
    try {
      const saved = localStorage.getItem('alaman_clients_v6');
      return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
    } catch {
      return INITIAL_CLIENTS;
    }
  });

  // Certificates & Official Accreditations State
  const [certificates, setCertificates] = useState(() => {
    try {
      const saved = localStorage.getItem('alaman_certificates_v1');
      return saved ? JSON.parse(saved) : INITIAL_CERTIFICATES;
    } catch {
      return INITIAL_CERTIFICATES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('alaman_certificates_v1', JSON.stringify(certificates));
    } catch {
      // ignore
    }
  }, [certificates]);

  // Accredited Authorities & Logos State
  const [accreditationLogos, setAccreditationLogos] = useState(() => {
    try {
      const saved = localStorage.getItem('alaman_accreditation_logos_v1');
      return saved ? JSON.parse(saved) : INITIAL_ACCREDITATION_LOGOS;
    } catch {
      return INITIAL_ACCREDITATION_LOGOS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('alaman_accreditation_logos_v1', JSON.stringify(accreditationLogos));
    } catch {
      // ignore
    }
  }, [accreditationLogos]);

  // Site Settings State
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('alaman_settings_v6') || sessionStorage.getItem('alaman_settings_v6') || localStorage.getItem('alaman_settings_v5');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.org_chart_image_url || parsed.org_chart_image_url.trim() === '') {
          parsed.org_chart_image_url = '/organizational_chart.jpg';
        }
        if (!parsed.company_documents_pdf_url || parsed.company_documents_pdf_url.trim() === '') {
          parsed.company_documents_pdf_url = '/documents/company_documents.pdf';
        }
        return { ...INITIAL_SETTINGS, ...parsed };
      }
      return INITIAL_SETTINGS;
    } catch {
      return INITIAL_SETTINGS;
    }
  });

  // Inbox Messages State
  const [inbox, setInbox] = useState(() => {
    try {
      const saved = localStorage.getItem('alaman_inbox_v6');
      return saved ? JSON.parse(saved) : INITIAL_INBOX;
    } catch {
      return INITIAL_INBOX;
    }
  });

  // Admin Authentication State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    return Boolean(localStorage.getItem('alaman_admin_session'));
  });

  // Load PDF from IndexedDB on initial mount
  useEffect(() => {
    getPdfFromIndexedDB('company_profile_pdf').then((storedPdf) => {
      if (storedPdf) {
        setSettings(prev => ({ ...prev, company_profile_url: storedPdf }));
      }
    });
  }, []);

  // Fetch Live Settings, Services, Projects, Clients from Supabase DB on initial mount for all visitors
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      // Fetch Site Settings
      supabase
        .from('site_settings')
        .select('*')
        .eq('id', 'main_settings')
        .maybeSingle()
        .then(({ data, error }) => {
          if (data && !error) {
            console.log('Successfully fetched live site settings from Supabase:', data);
            setSettings(prev => {
              const merged = { ...prev, ...data };
              if (data.company_profile_url === 'indexeddb:company_profile_pdf' && prev.company_profile_url && prev.company_profile_url.startsWith('data:')) {
                merged.company_profile_url = prev.company_profile_url;
              }
              if (!merged.org_chart_image_url || merged.org_chart_image_url.trim() === '') {
                merged.org_chart_image_url = '/organizational_chart.jpg';
              }
              return merged;
            });
          }
        })
        .catch(err => console.warn('Supabase site_settings fetch error:', err));

      // Fetch Services
      supabase
        .from('services')
        .select('*')
        .order('sort_order', { ascending: true })
        .then(({ data, error }) => {
          if (data && !error && data.length > 0) {
            setServices(data);
          }
        })
        .catch(err => console.warn('Supabase services fetch error:', err));

      // Fetch Projects
      supabase
        .from('projects')
        .select('*')
        .order('sort_order', { ascending: true })
        .then(({ data, error }) => {
          if (data && !error && data.length > 0) {
            setProjects(data);
          }
        })
        .catch(err => console.warn('Supabase projects fetch error:', err));

      // Fetch Clients
      supabase
        .from('clients')
        .select('*')
        .then(({ data, error }) => {
          if (data && !error && data.length > 0) {
            setClients(data);
          }
        })
        .catch(err => console.warn('Supabase clients fetch error:', err));
    }
  }, []);

  // Save to LocalStorage & SessionStorage on change with try-catch fallback
  useEffect(() => {
    try {
      localStorage.setItem('alaman_services_v6', JSON.stringify(services));
    } catch (e) {
      console.warn('Failed to save services to localStorage', e);
    }
  }, [services]);

  useEffect(() => {
    try {
      localStorage.setItem('alaman_projects_v6', JSON.stringify(projects));
    } catch (e) {
      console.warn('Failed to save projects to localStorage', e);
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem('alaman_clients_v6', JSON.stringify(clients));
    } catch (e) {
      console.warn('Failed to save clients to localStorage', e);
    }
  }, [clients]);

  useEffect(() => {
    try {
      // Create a light settings copy for localStorage to prevent 5MB QuotaExceededError when storing PDF Base64
      const cleanSettings = { ...settings };
      if (cleanSettings.company_profile_url && cleanSettings.company_profile_url.startsWith('data:')) {
        cleanSettings.company_profile_url = 'indexeddb:company_profile_pdf';
      }
      localStorage.setItem('alaman_settings_v6', JSON.stringify(cleanSettings));
    } catch (e) {
      console.warn('Failed to save settings to localStorage, trying sessionStorage...', e);
      try {
        const cleanSettings = { ...settings };
        if (cleanSettings.company_profile_url && cleanSettings.company_profile_url.startsWith('data:')) {
          cleanSettings.company_profile_url = 'indexeddb:company_profile_pdf';
        }
        sessionStorage.setItem('alaman_settings_v6', JSON.stringify(cleanSettings));
      } catch (e2) {
        console.warn('SessionStorage quota fallback also exceeded', e2);
      }
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem('alaman_inbox_v6', JSON.stringify(inbox));
    } catch (e) {
      console.warn('Failed to save inbox to localStorage', e);
    }
  }, [inbox]);

  // Admin Auth Handlers
  const adminLogin = (username, password) => {
    if ((username || '').trim() === 'alaman' && password === 'Alaman@26') {
      localStorage.setItem('alaman_admin_session', 'active_token_' + Date.now());
      setIsAdminAuthenticated(true);
      return { success: true };
    }
    return { success: false, message: 'اسم المستخدم أو كلمة المرور غير صحيحة' };
  };

  const adminLogout = () => {
    localStorage.removeItem('alaman_admin_session');
    setIsAdminAuthenticated(false);
  };

  // Service CRUD
  const saveService = async (serviceData) => {
    let updatedItem;
    if (serviceData.id) {
      updatedItem = { ...serviceData };
      setServices(prev => prev.map(s => s.id === serviceData.id ? updatedItem : s));
    } else {
      updatedItem = {
        ...serviceData,
        id: "serv-" + Date.now(),
        slug: serviceData.slug || serviceData.title_en.toLowerCase().replace(/\s+/g, '-')
      };
      setServices(prev => [...prev, updatedItem]);
    }

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('services').upsert(updatedItem);
      } catch (e) {
        console.warn('Supabase saveService warning:', e);
      }
    }
  };

  const deleteService = async (id) => {
    setServices(prev => prev.filter(s => s.id !== id));
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('services').delete().eq('id', id);
      } catch (e) {
        console.warn('Supabase deleteService warning:', e);
      }
    }
  };

  // Project CRUD
  const saveProject = async (projectData) => {
    let updatedItem;
    if (projectData.id) {
      updatedItem = { is_published: true, ...projectData };
      setProjects(prev => prev.map(p => p.id === projectData.id ? updatedItem : p));
    } else {
      updatedItem = {
        is_published: true,
        ...projectData,
        id: "proj-" + Date.now(),
        slug: projectData.slug || (projectData.title_en ? projectData.title_en.toLowerCase().replace(/\s+/g, '-') : 'proj')
      };
      setProjects(prev => [...prev, updatedItem]);
    }

    if (isSupabaseConfigured && supabase) {
      try {
        const { image_url2, image_url3, ...cleanForDb } = updatedItem;
        const { error } = await supabase.from('projects').upsert(cleanForDb);
        if (error) {
          console.warn('Supabase saveProject DB error:', error.message);
        } else {
          console.log('Successfully saved project to Supabase DB:', updatedItem.id);
        }
      } catch (e) {
        console.warn('Supabase saveProject exception:', e);
      }
    }
  };

  const deleteProject = async (id) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('projects').delete().eq('id', id);
      } catch (e) {
        console.warn('Supabase deleteProject warning:', e);
      }
    }
  };

  // Client CRUD
  const saveClient = async (clientData) => {
    let updatedItem;
    if (clientData.id) {
      updatedItem = { ...clientData };
      setClients(prev => prev.map(c => c.id === clientData.id ? updatedItem : c));
    } else {
      updatedItem = { ...clientData, id: "c-" + Date.now() };
      setClients(prev => [...prev, updatedItem]);
    }

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('clients').upsert(updatedItem);
      } catch (e) {
        console.warn('Supabase saveClient warning:', e);
      }
    }
  };

  const deleteClient = async (id) => {
    setClients(prev => prev.filter(c => c.id !== id));
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('clients').delete().eq('id', id);
      } catch (e) {
        console.warn('Supabase deleteClient warning:', e);
      }
    }
  };

  // Certificate CRUD
  const saveCertificate = (certData) => {
    if (certData.id) {
      setCertificates(prev => prev.map(c => c.id === certData.id ? { ...certData } : c));
    } else {
      const newCert = { ...certData, id: "cert-" + Date.now() };
      setCertificates(prev => [...prev, newCert]);
    }
  };

  const deleteCertificate = (id) => {
    setCertificates(prev => prev.filter(c => c.id !== id));
  };

  // Accreditation Authority Logos CRUD
  const saveAccreditationLogo = (logoData) => {
    if (logoData.id) {
      setAccreditationLogos(prev => prev.map(l => l.id === logoData.id ? { ...logoData } : l));
    } else {
      const newLogo = { ...logoData, id: "auth-" + Date.now() };
      setAccreditationLogos(prev => [...prev, newLogo]);
    }
  };

  const deleteAccreditationLogo = (id) => {
    setAccreditationLogos(prev => prev.filter(l => l.id !== id));
  };

  // Inbox Submission
  const submitInboxMessage = (msgData) => {
    const newMsg = {
      ...msgData,
      id: "msg-" + Date.now(),
      status: "New",
      created_at: new Date().toISOString()
    };
    setInbox(prev => [newMsg, ...prev]);

    if (isSupabaseConfigured && supabase) {
      supabase.from('inbox_messages').insert([newMsg]).then(({ error }) => {
        if (error) console.warn('Supabase inbox sync warning:', error);
      });
    }

    return newMsg;
  };

  const updateInboxStatus = (id, newStatus) => {
    setInbox(prev => prev.map(m => m.id === id ? { ...m, status: newStatus } : m));
    if (isSupabaseConfigured && supabase) {
      supabase.from('inbox_messages').update({ status: newStatus }).eq('id', id).then(({ error }) => {
        if (error) console.warn('Supabase status sync warning:', error);
      });
    }
  };

  const deleteInboxMessage = (id) => {
    setInbox(prev => prev.filter(m => m.id !== id));
    if (isSupabaseConfigured && supabase) {
      supabase.from('inbox_messages').delete().eq('id', id).then(({ error }) => {
        if (error) console.warn('Supabase delete msg warning:', error);
      });
    }
  };

  // Update Settings
  const updateSettings = async (newSettings) => {
    if (newSettings.company_profile_url) {
      if (newSettings.company_profile_url.startsWith('data:')) {
        savePdfToIndexedDB('company_profile_pdf', newSettings.company_profile_url);
      }
    } else {
      removePdfFromIndexedDB('company_profile_pdf');
    }

    setSettings(prev => ({ ...prev, ...newSettings }));

    if (isSupabaseConfigured && supabase) {
      const cleanForDb = { ...newSettings };
      if (cleanForDb.company_profile_url && cleanForDb.company_profile_url.startsWith('data:')) {
        cleanForDb.company_profile_url = 'indexeddb:company_profile_pdf';
      }
      try {
        const { error } = await supabase.from('site_settings').upsert({ id: 'main_settings', ...cleanForDb });
        if (error) {
          console.warn('Supabase settings DB upsert warning:', error.message);
        } else {
          console.log('Successfully synced site_settings to Supabase database!');
        }
      } catch (err) {
        console.warn('Supabase settings DB upsert catch:', err);
      }
    }
  };

  // Profile PDF Modal State
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const openProfileModal = () => setIsProfileModalOpen(true);
  const closeProfileModal = () => setIsProfileModalOpen(false);

  const syncAllProjectsToSupabase = async () => {
    if (!isSupabaseConfigured || !supabase) return { success: false, message: 'Supabase not configured' };
    try {
      for (const p of projects) {
        const { image_url2, image_url3, ...cleanP } = p;
        cleanP.is_published = true;
        const { error } = await supabase.from('projects').upsert(cleanP);
        if (error) console.warn('Sync project error:', p.id, error.message);
      }
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  return (
    <DataContext.Provider value={{
      services,
      projects,
      clients,
      certificates,
      accreditationLogos,
      settings,
      inbox,
      isAdminAuthenticated,
      isProfileModalOpen,
      openProfileModal,
      closeProfileModal,
      adminLogin,
      adminLogout,
      saveService,
      deleteService,
      saveProject,
      deleteProject,
      saveClient,
      deleteClient,
      saveCertificate,
      deleteCertificate,
      saveAccreditationLogo,
      deleteAccreditationLogo,
      submitInboxMessage,
      updateInboxStatus,
      deleteInboxMessage,
      updateSettings,
      syncAllProjectsToSupabase
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
