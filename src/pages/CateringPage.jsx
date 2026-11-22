import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import confetti from 'canvas-confetti';
import {
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Headphones,
  ArrowRight,
  Check,
  Star,
  X,
  Sparkles,
  PhoneCall,
  Calendar,
  Users,
  Utensils,
  ShieldCheck,
  Lock,
  ArrowLeft,
  ShoppingCart,
  ClipboardList,
  HelpCircle,
  MessageSquare,
  Phone,
  FileText,
  CheckCircle2,
  Clock,
  Filter,
  Sun,
  Sunset,
  Moon,
  Coffee,
  Award,
  Flame,
  ExternalLink,
  Info
} from 'lucide-react';

export const CateringPage = () => {
  const { navigateTo, totalCartCount, cart, showToast, setIsLocationModalOpen, user } = useShop();

  // Hero carousel slide (0 = 3 Cards Delivery/Meal/Catering, 1 = Order Items by Kg)
  const [heroSlide, setHeroSlide] = useState(0);

  // Menu Explorer category tab ('morning' | 'afternoon' | 'snacks' | 'night')
  const [activeMenuMealTab, setActiveMenuMealTab] = useState('morning');
  // Dietary filter ('all' | 'veg' | 'non-veg')
  const [menuDietFilter, setMenuDietFilter] = useState('all');
  // Selected menu for detailed item view modal
  const [selectedMenuDetail, setSelectedMenuDetail] = useState(null);

  // Tell us about your event modal state
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [eventStep, setEventStep] = useState(1); // 1 = Meal Time & Preference, 2 = Choose Available Menu & Guests
  const [selectedMealTime, setSelectedMealTime] = useState('Lunch');
  const [selectedPreference, setSelectedPreference] = useState('Veg');
  const [guestCount, setGuestCount] = useState(25);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [eventDate, setEventDate] = useState('');

  // Dedicated Catering Enquiry Modal state
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [isEnquirySubmitted, setIsEnquirySubmitted] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    occasion: 'Birthday Party',
    guests: '50',
    date: '',
    mealTime: 'Lunch',
    preference: 'Both Veg & Non-Veg',
    serviceStyle: 'Live Buffet Catering',
    budgetPerPlate: '₹350 - ₹500 (Deluxe)',
    notes: ''
  });

  // Auto slide hero carousel every 5.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroSlide((prev) => (prev === 0 ? 1 : 0));
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const saveEnquiryToStorage = (data) => {
    try {
      const existing = JSON.parse(localStorage.getItem('sumadhura_catering_enquiries') || '[]');
      const newEnquiry = {
        id: `ENQ-${Date.now().toString().slice(-6)}`,
        createdAt: new Date().toISOString(),
        status: 'New Lead',
        ...data
      };
      existing.unshift(newEnquiry);
      localStorage.setItem('sumadhura_catering_enquiries', JSON.stringify(existing));
      window.dispatchEvent(new CustomEvent('sumadhura_catering_enquiries_updated', { detail: newEnquiry }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleWhatsAppEnquiry = (customData = null) => {
    const data = customData || enquiryForm;
    const msg = `Hello Sumadhura Caterers! 🍛🎉\n\nI would like to make an enquiry for catering in Hyderabad:\n- Name: ${data.name || 'Customer'}\n- Phone: ${data.phone || 'Direct WhatsApp'}\n- Occasion: ${data.occasion}\n- Expected Guests: ${data.guests}\n- Event Date: ${data.date || 'Upcoming'}\n- Meal Time: ${data.mealTime}\n- Food Preference: ${data.preference}\n- Service Style: ${data.serviceStyle}\n- Budget Range: ${data.budgetPerPlate}\n${data.notes ? `- Special Requests: ${data.notes}\n` : ''}\nPlease connect with me and share the customized menu options!`;
    const encoded = encodeURIComponent(msg);
    saveEnquiryToStorage(data);
    window.open(`https://wa.me/919121288450?text=${encoded}`, '_blank');
    showToast('Connecting with Sumadhura Catering Desk on WhatsApp!');
    setIsEnquiryModalOpen(false);
  };

  const handleSubmitEnquiry = (e) => {
    e?.preventDefault();
    if (!enquiryForm.name.trim() || !enquiryForm.phone.trim()) {
      showToast('Please enter your Name and Mobile Number.', 'error');
      return;
    }
    saveEnquiryToStorage(enquiryForm);
    try {
      confetti({ particleCount: 110, spread: 75, origin: { y: 0.6 } });
    } catch {}
    setIsEnquirySubmitted(true);
    showToast('🎉 Catering Enquiry submitted! Our banquet manager will call you within 15 mins.', 'success');
  };

  // 4 Main Meal Time Categories
  const mealCategories = [
    {
      id: 'morning',
      key: 'Breakfast',
      name: 'Morning',
      slot: 'Breakfast',
      time: '7:00 AM – 10:30 AM',
      icon: '🥞',
      tagline: 'Authentic Telugu & South Indian tiffins, live dosa counters & degree filter coffee',
      badge: 'Breakfast Menus'
    },
    {
      id: 'afternoon',
      key: 'Lunch',
      name: 'Afternoon',
      slot: 'Lunch',
      time: '12:00 PM – 3:30 PM',
      icon: '🍛',
      tagline: 'Shahi Hyderabadi dum biryani handis, traditional banana leaf feasts & meal boxes',
      badge: 'Lunch Menus'
    },
    {
      id: 'snacks',
      key: 'Snacks',
      name: 'Snacks',
      slot: 'High Tea & Snacks',
      time: '4:00 PM – 7:00 PM',
      icon: '☕',
      tagline: 'Kadak Irani chai, Osmania biscuits, live chaat carnival & party platters',
      badge: 'High Tea & Snacks'
    },
    {
      id: 'night',
      key: 'Dinner',
      name: 'Night',
      slot: 'Dinner & Banquets',
      time: '7:30 PM – 11:30 PM',
      icon: '🍲',
      tagline: 'Grand royal Nizami live banquets, Telangana bagara dinners & midnight party boxes',
      badge: 'Dinner Menus'
    }
  ];

  // 12 Comprehensive Catering Menus across the 4 Time Slots
  const allCateringMenus = [
    // -------------------------------------------------------------------------
    // 1. MORNING (BREAKFAST) MENUS
    // -------------------------------------------------------------------------
    {
      id: 'menu-morning-1',
      category: 'morning',
      mealSlot: 'Morning Breakfast',
      title: 'Royal South Indian Tiffin Banquet',
      type: 'veg',
      price: 169,
      unit: 'guest',
      minGuests: 15,
      badge: 'Best Seller for Pujas & Functions',
      badgeColor: 'amber',
      image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
      description: 'Steaming hot authentic Andhra tiffin buffet with live ghee dosa counter, crispy vadas and Kumbakonam degree filter coffee.',
      dishes: [
        'Live Ghee Roast & Masala Dosa Counter',
        'Steaming Thatte Ghee Idli with Gunpowder Podi',
        'Golden Crispy Medu Vada with Sambar',
        'Puffed Pooris with Telugu Potato Kurma',
        'Rava Upma / Ghee Pongal with Cashews',
        'Warm Pineapple Sheera / Rava Kesari',
        'Kumbakonam Degree Filter Coffee & Kadak Tea',
        'Fresh Coconut, Allam (Ginger) & Tomato Chutneys'
      ],
      sections: [
        {
          title: 'Live Counters & Fresh Tiffins',
          items: [
            'Live Ghee Roast Dosa, Onion Dosa & Masala Dosa Counter (made hot to order)',
            'Steaming Thatte Idli topped with Telugu Gunpowder Podi & Pure Cow Desi Ghee',
            'Golden Crisp Medu Vada (crunchy outside, fluffy inside)',
            'Hot Fluffy Wheat Pooris with Homestyle Potato Peas Kurma',
            'Ghee Pongal garnished with fried cashews & black pepper'
          ]
        },
        {
          title: 'Sweets & Beverages',
          items: [
            'Rich Pineapple Sheera / Traditional Rava Kesari with Cashews',
            'Freshly Brewed Kumbakonam Degree Filter Coffee',
            'Cardamom Masala Tea',
            'Packaged Mineral Water'
          ]
        },
        {
          title: 'Traditional Chutneys & Sambar',
          items: [
            'Fresh Grated Coconut Chutney with Mustard Tadka',
            'Authentic Andhra Allam (Ginger) Pachadi',
            'Spicy Tomato Onion Chutney',
            'Aromatic Drumstick Vegetable Sambar'
          ]
        },
        {
          title: 'Service Inclusions',
          items: [
            'Stainless steel food warmers & chaffing dishes',
            'Eco-friendly areca nut palm leaf plates & wooden cutlery',
            'Live tawa stove setup & 2 uniformed serving staff'
          ]
        }
      ]
    },
    {
      id: 'menu-morning-2',
      category: 'morning',
      mealSlot: 'Morning Breakfast',
      title: 'Telugu Traditional Ulavacharu Tiffin Feast',
      type: 'non-veg',
      price: 219,
      unit: 'guest',
      minGuests: 20,
      badge: 'Andhra Heritage Special',
      badgeColor: 'rose',
      image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80',
      description: 'Rich regional breakfast featuring hot MLA Pesarattu with Upma, Andhra country chicken kurma or paneer kurma and badam milk.',
      dishes: [
        'Live MLA Pesarattu Counter with Upma Filling',
        'Telugu Natukodi (Country Chicken) Kurma / Paneer Kurma',
        'Ghee Button Idlis with Podi',
        'Crisp Mysore Bonda with Onion Chutney',
        'Rich Semiya Payasam Sweet',
        'Kumbakonam Filter Coffee & Badam Milk',
        '3 Andhra Pachadis & Drumstick Sambar'
      ],
      sections: [
        {
          title: 'Signature Live Specialties',
          items: [
            'Live MLA Pesarattu Counter with Upma Filling & Fresh Ginger Chutney',
            'Spicy Telugu Natukodi (Country Chicken) Kurma (Veg alternative: Paneer Cashew Kurma)',
            'Crisp Mysore Bajji / Bonda with Roasted Gram Chutney',
            'Steamed Ghee Idlis with Spiced Karampodi'
          ]
        },
        {
          title: 'Dessert & Sips',
          items: [
            'Traditional Andhra Semiya Payasam with Roasted Dry Fruits',
            'Warm Saffron Badam Milk',
            'Degree Filter Coffee & Tea'
          ]
        },
        {
          title: 'Chutneys & Accompaniments',
          items: [
            'Fresh Coconut Chutney',
            'Andhra Red Chilli Garlic Pachadi',
            'Hot Sambar & Ghee Dip'
          ]
        },
        {
          title: 'Service Inclusions',
          items: [
            'Chafing dishes buffet setup',
            'Banana leaf service plates and cutlery',
            'On-site cooks and service boys'
          ]
        }
      ]
    },
    {
      id: 'menu-morning-3',
      category: 'morning',
      mealSlot: 'Morning Breakfast Box',
      title: 'Executive Corporate Morning Breakfast Box',
      type: 'veg',
      price: 139,
      unit: 'box',
      minGuests: 15,
      badge: 'Hygienic Bento Box',
      badgeColor: 'blue',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
      description: 'Individually portioned and sealed hot breakfast bento tray with sealed chutney cups and beverage for corporate meetings.',
      dishes: [
        '2 Steamed Button Idlis with Ghee',
        '1 Golden Crispy Medu Vada',
        '2 Mini Pooris with Potato Masala',
        'Mini Masala Upma Cup',
        'Rava Kesari Sweet',
        'Sealed Coconut & Tomato Chutney Cups',
        'Flask Degree Filter Coffee / Tea'
      ],
      sections: [
        {
          title: 'Meal Box Contents',
          items: [
            '2 Steamed Soft Button Idlis with pure desi ghee drizzle',
            '1 Golden Crispy Medu Vada',
            '2 Mini Soft Wheat Pooris with Aloo Kurma cup',
            'Mini Masala Upma cup with fried cashews',
            'Warm Rava Kesari sweet'
          ]
        },
        {
          title: 'Dips & Beverage',
          items: [
            'Fresh Coconut Chutney (Air-tight sealed cup)',
            'Spicy Tomato Chutney (Air-tight sealed cup)',
            'Hot Drumstick Sambar in spill-proof container',
            'Fresh Degree Filter Coffee or Tea in thermal flask'
          ]
        },
        {
          title: 'Packaging & Cutlery',
          items: [
            '5-compartment microwave-safe food tray with tamper-evident seal',
            'Individually wrapped wooden spoon, fork, wet wipe, toothpick and tissue'
          ]
        }
      ]
    },

    // -------------------------------------------------------------------------
    // 2. AFTERNOON (LUNCH) MENUS
    // -------------------------------------------------------------------------
    {
      id: 'menu-afternoon-1',
      category: 'afternoon',
      mealSlot: 'Afternoon Lunch',
      title: 'Shahi Hyderabadi Dum Biryani Lunch Feast',
      type: 'non-veg',
      price: 329,
      unit: 'guest',
      minGuests: 20,
      badge: 'Hyderabad #1 Signature',
      badgeColor: 'amber',
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
      description: 'Authentic firewood handi Dum Biryani prepared with aged Daawat basmati, chicken/mutton, live starters and Nizami desserts.',
      dishes: [
        'Welcome Drink: Shahi Rose Sharbat / Jaljeera',
        'Starters: Chicken 65 & Live Paneer Majestic',
        'Shahi Hyderabadi Chicken Dum Biryani (Live Handi)',
        'Nizami Special Veg Dum Biryani',
        'Slow-cooked Mirchi Ka Salan (Peanut Sesame Gravy)',
        'Creamy Boondi Cucumber Raita',
        'Butter Rumali Roti & Paneer Butter Masala',
        'Double Ka Meetha with Rabri & Cashews',
        'Hot Gulab Jamun & Sweet Banarasi Paan'
      ],
      sections: [
        {
          title: 'Welcome Sips & Live Starters',
          items: [
            'Chilled Shahi Gulab Rose Sharbat / Mint Jaljeera',
            'Authentic Hyderabadi Crispy Chicken 65 (bone-in/boneless)',
            'Live Paneer Majestic with curry leaves & green chilies',
            'Crispy Golden Veg Spring Rolls with sweet chilli dip'
          ]
        },
        {
          title: 'Main Course & Biryani Handi',
          items: [
            'Royal Hyderabadi Dum Biryani (Chicken / Mutton) with long-grain aged basmati rice',
            'Nizami Shahi Veg Dum Biryani with fresh garden veggies & paneer',
            'Authentic Slow-Simmered Mirchi Ka Salan',
            'Thick Cold Cucumber & Boondi Raita'
          ]
        },
        {
          title: 'Breads & Curries',
          items: [
            'Hot Tawa Butter Rumali Roti & Phulkas',
            'Rich Creamy Paneer Butter Masala',
            'Steamed Rice with Tomato Rasam & Papad'
          ]
        },
        {
          title: 'Royal Nizami Sweets',
          items: [
            'Hyderabadi Double Ka Meetha topped with pistachio mawa & rabri',
            'Hot Melt-in-Mouth Gulab Jamun (2 pcs)',
            'Sweet Mitha Banarasi Paan Counter'
          ]
        },
        {
          title: 'Service Inclusions',
          items: [
            'Brass Handi and copper chafing dishes display',
            'Heavy-duty Melamine or Bagasse dinner plates, spoons and napkins',
            '4 Uniformed stewards & banquet supervisor'
          ]
        }
      ]
    },
    {
      id: 'menu-afternoon-2',
      category: 'afternoon',
      mealSlot: 'Afternoon Lunch',
      title: 'Traditional Andhra Bhojanam (Banana Leaf Banquet)',
      type: 'veg',
      price: 279,
      unit: 'guest',
      minGuests: 25,
      badge: '100% Pure Veg Heritage',
      badgeColor: 'emerald',
      image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80',
      description: 'Grand 16-item authentic Telugu meal served on fresh green plantain banana leaves with pure cow desi ghee, podis and pulusu.',
      dishes: [
        'Hot Sonamasuri Rice with Pure Cow Desi Ghee',
        'Kandi Podi, Nalla Karam & Karampodi',
        'Traditional Gongura Pachadi & Mango Avakaya',
        'Gutti Vankaya (Stuffed Brinjal) Curry',
        'Paneer Cashew Veg Pulao with Salan',
        'Tomato Pappu (Dal) with Ghee Tadka',
        'Crispy Dondakaya & Aloo Vepudu',
        'Drumstick Majjiga Pulusu & Pepper Rasam',
        'Poornam Boorelu & Atreyapuram Pootharekulu',
        'Thick Organic Set Curd, Biyyapu Vadiyalu & Paan'
      ],
      sections: [
        {
          title: 'Rice, Podis & Desi Ghee',
          items: [
            'Piping Hot Sonamasuri Rice served with Pure Cow Desi Ghee',
            'Kandi Podi, Nalla Karam Podi & Karivepaku Podi',
            'Authentic Spicy Andhra Gongura Pachadi',
            'Traditional Mango Avakaya Pickle'
          ]
        },
        {
          title: 'Main Curries & Dal',
          items: [
            'Famous Gutti Vankaya (Stuffed Baby Brinjal) Gravy',
            'Andhra Tomato Pappu with mustard curry-leaf tadka',
            'Fragrant Paneer Cashew Pulao with Biryani Kurma',
            'Crispy Dondakaya (Ivy Gourd) & Potato Vepudu'
          ]
        },
        {
          title: 'Pulusu, Rasam & Curd',
          items: [
            'Drumstick Majjiga Pulusu (Traditional spiced buttermilk stew)',
            'Authentic Andhra Miriyala (Pepper) Rasam',
            'Thick Farm Set Curd & Rice',
            'Crunchy Biyyapu Vadiyalu & Appadam'
          ]
        },
        {
          title: 'Heritage Sweets',
          items: [
            'Hot Traditional Poornam Boorelu (sweet jaggery & dal filling)',
            'Authentic Atreyapuram Bellam Pootharekulu',
            'Sweet Mitha Paan'
          ]
        },
        {
          title: 'Service Inclusions',
          items: [
            'Fresh whole green plantain banana leaves with plate holders',
            'Traditional serving staff in ethnic attire',
            'Continuous hot food refills and complete post-event cleaning'
          ]
        }
      ]
    },
    {
      id: 'menu-afternoon-3',
      category: 'afternoon',
      mealSlot: 'Afternoon Lunch Box',
      title: 'Deluxe Corporate Executive Lunch Box',
      type: 'veg',
      price: 199,
      unit: 'box',
      minGuests: 15,
      badge: 'Corporate Premium Bento',
      badgeColor: 'blue',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
      description: 'Hygienic 5-compartment hot lunch bento box with rotis, biryani rice, 2 rich curries, dessert and salad for corporate teams.',
      dishes: [
        '2 Soft Ghee Whole Wheat Phulkas',
        'Hyderabadi Dum Biryani Rice / Fragrant Jeera Rice',
        'Paneer Butter Masala (or Chicken Kadai)',
        'Creamy Dal Makhani / Dal Tadka',
        'Cooling Mint Cucumber Raita cup',
        'Fresh Green Garden Salad & Pickle',
        'Hot Gulab Jamun (1 pc)',
        'Packaged 250ml Bottled Water'
      ],
      sections: [
        {
          title: 'Meal Box Elements',
          items: [
            '2 Soft Whole Wheat Ghee Phulkas wrapped in foil',
            'Fragrant Dum Biryani Rice / Jeera Rice',
            'Rich Paneer Butter Masala (or Chicken Kadai Curry for Non-Veg)',
            'Slow-cooked Dal Makhani / Dal Tadka',
            'Garden fresh cucumber, carrot and onion salad with lemon slice'
          ]
        },
        {
          title: 'Accompaniments & Sweet',
          items: [
            'Thick Cooling Mint Cucumber Raita sealed cup',
            'Spicy Mango Pickle sachet',
            'Hot Gulab Jamun in syrup sealed cup',
            'Packaged 250ml mineral drinking water bottle'
          ]
        },
        {
          title: 'Packaging & Hygiene',
          items: [
            'Food-grade tamper-evident sealed compartment tray',
            'Paper bag packing with cutlery kit (wooden spoon, fork, napkin, toothpick, hand sanitizer wipe)'
          ]
        }
      ]
    },

    // -------------------------------------------------------------------------
    // 3. SNACKS (HIGH TEA & EVENING SNACKS) MENUS
    // -------------------------------------------------------------------------
    {
      id: 'menu-snacks-1',
      category: 'snacks',
      mealSlot: 'Evening Snacks & High Tea',
      title: 'Hyderabadi Irani Chai & Snack Platter',
      type: 'veg',
      price: 129,
      unit: 'guest',
      minGuests: 15,
      badge: 'Hyderabad Evening Classic',
      badgeColor: 'amber',
      image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
      description: 'Authentic Hyderabad evening high tea with rich dum Irani chai, melt-in-mouth Osmania biscuits and piping hot street savouries.',
      dishes: [
        'Authentic Dum Irani Chai (Kadak Mawa Tea)',
        'Filter Coffee / Green Tea Counter',
        'Fresh Osmania Biscuits & Chand Biscuits',
        'Crispy Cocktail Onion Samosas with Mint Chutney',
        'Stuffed Mirchi Bajji with Lemon & Raw Onions',
        'Hyderabadi Veg Lukmi / Keema Lukmi',
        'Corn Cheese Balls & Potato Fingers',
        'Ghee Badam Halwa / Besan Ladoo'
      ],
      sections: [
        {
          title: 'Hot Brewing Station',
          items: [
            'Authentic Hyderabad Dum Irani Chai (thick, creamy, slow-brewed with mawa milk)',
            'Kumbakonam Degree Filter Coffee',
            'Cardamom Green Tea Option',
            'Traditional ceramic kulhads or disposable cups'
          ]
        },
        {
          title: 'Hyderabadi Bakery Specialties',
          items: [
            'Fresh Baked Osmania Biscuits (melt-in-mouth signature)',
            'Traditional Half-Moon Chand Biscuits',
            'Crisp Fruit Rusk'
          ]
        },
        {
          title: 'Piping Hot Savouries',
          items: [
            'Crisp Cocktail Onion Samosas with Spicy Mint Chutney',
            'Stuffed Mirchi Bajji with Ajwain, Lemon & Diced Raw Onions',
            'Hyderabadi Veg Lukmi / Chicken Keema Lukmi pastry pockets',
            'Golden Fried Corn Cheese Balls'
          ]
        },
        {
          title: 'Sweet Finish & Service',
          items: [
            'Rich Ghee Badam Halwa / Besan Ladoo',
            'Tea urns, buffet table arrangement, disposables and 1 server'
          ]
        }
      ]
    },
    {
      id: 'menu-snacks-2',
      category: 'snacks',
      mealSlot: 'Live Evening Chaat Counter',
      title: 'Live Chaat & Street Food Carnival Counter',
      type: 'veg',
      price: 189,
      unit: 'guest',
      minGuests: 25,
      badge: 'Birthday & Get-Together Hit',
      badgeColor: 'rose',
      image: 'https://images.unsplash.com/photo-1505253758473-96b7015fcd40?auto=format&fit=crop&w=600&q=80',
      description: 'Interactive live street food counters with professional chaat chefs preparing spicy pani puris, dahi puris and pav bhaji fresh on-site.',
      dishes: [
        'Live Pani Puri (Teekha Pudina, Meetha Saunth & Hing Water)',
        'Live Dahi Sev Puri & Papdi Chaat Stall',
        'Amul Butter Pav Bhaji with Toasted Ladi Pavs',
        'Delhi-style Hot Aloo Tikki Chole Chaat',
        'Crispy French Fries & Cheese Nuggets',
        'Live Hot Jalebi Counter with Malai Rabri',
        'Watermelon Mint Mojito / Kesar Mango Lassi'
      ],
      sections: [
        {
          title: 'Live Chaat Master Stalls',
          items: [
            'Live Pani Puri Counter with 3 waters (Teekha Pudina, Sweet Dates Tamarind, Tangy Hing) & Ragda/Boondi',
            'Live Dahi Papdi Chaat & Sev Batata Puri with sweet churned curd & pomegranate',
            'Delhi-style Golden Crisp Aloo Tikki with Hot Pindi Chole Masala',
            'Steaming Pav Bhaji prepared with 100% Amul Butter and fresh Pavs'
          ]
        },
        {
          title: 'Party Finger Foods',
          items: [
            'Crispy French Fries with Peri Peri seasoning',
            'Corn Cheese Croquettes',
            'Crisp Veg Manchurian Dry Balls'
          ]
        },
        {
          title: 'Live Sweets & Mocktails',
          items: [
            'Live Tawa Hot Jalebi Counter served with thickened Malai Rabri',
            'Fresh Watermelon Mint Mojito / Thick Kesar Mango Lassi'
          ]
        },
        {
          title: 'Inclusions',
          items: [
            'Decorated carnival food stalls with lighting and umbrellas',
            '2 Professional chaat chefs & 1 helper',
            'Biodegradable bowls, spoons and dustbins included'
          ]
        }
      ]
    },
    {
      id: 'menu-snacks-3',
      category: 'snacks',
      mealSlot: 'Evening High Tea Box',
      title: 'High-Tea Cocktail Party Snack Box',
      type: 'veg',
      price: 159,
      unit: 'box',
      minGuests: 15,
      badge: 'Finger Food Box',
      badgeColor: 'blue',
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
      description: 'Aesthetically boxed evening finger food selection for club get-togethers, school meets, sports events and corporate evenings.',
      dishes: [
        'Grilled Herb Paneer / Chicken Mayo Sandwich',
        '2 Crispy Cocktail Samosas',
        '2 Veg Spring Rolls with Sweet Chilli Dip',
        'Roasted Salted Cashews & Almonds Cup',
        'Fudgy Belgian Chocolate Brownie',
        'Cold Coffee Can / Packaged Fruit Juice'
      ],
      sections: [
        {
          title: 'Savory Finger Bites',
          items: [
            'Triple Layer Grilled Herb Paneer Sandwich (or Smoked Chicken Mayo for Non-Veg)',
            '2 Crispy Mini Cocktail Samosas with tamarind dip',
            '2 Golden Veg Spring Rolls with sweet chilli glaze',
            'Mini cup of roasted salted premium cashews and California almonds'
          ]
        },
        {
          title: 'Dessert & Cold Drink',
          items: [
            'Fudgy Belgian Dark Chocolate Walnut Brownie',
            'Chilled Canned Cold Coffee / Minute Maid Mixed Fruit Juice'
          ]
        },
        {
          title: 'Packaging & Amenities',
          items: [
            'Custom Kraft high-tea gift box with handle',
            'Wet sanitizing wipe, toothpick, paper napkin and mint'
          ]
        }
      ]
    },

    // -------------------------------------------------------------------------
    // 4. NIGHT (DINNER & BANQUETS) MENUS
    // -------------------------------------------------------------------------
    {
      id: 'menu-night-1',
      category: 'night',
      mealSlot: 'Night Royal Dinner',
      title: 'Royal Nizami Live Banquet Dinner',
      type: 'non-veg',
      price: 489,
      unit: 'guest',
      minGuests: 30,
      badge: 'Grand Wedding & Reception Special',
      badgeColor: 'amber',
      image: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=600&q=80',
      description: 'Sumptuous multi-course royal dinner with live charcoal tandoor, authentic handi dum biryani, live naan counter and dessert buffet.',
      dishes: [
        'Welcome Drinks: Blue Lagoon Mojito & Shahi Badam Thandai',
        '4 Live Starters: Tandoori Chicken Tangdi, Fish Amritsari, Paneer Malai Tikka & Crispy Corn',
        'Royal Hyderabadi Mutton Dum Biryani (Live Handi)',
        'Hyderabadi Chicken Dum Biryani & Nizami Veg Dum Biryani',
        'Live Butter Naan, Garlic Roti & Mughlai Paratha',
        'Mughlai Butter Chicken Gravy & Paneer Tikka Masala',
        'Dal Bukhara (slow-simmered 12 hours) & Bagara Rice',
        'Live Hot Jalebi with Malai Rabri & Hyderabadi Shahi Tukda',
        '3 Ice Cream Counter Flavours & Sweet Banarasi Paan'
      ],
      sections: [
        {
          title: 'Welcome Drinks & Live Tandoor Starters',
          items: [
            'Chilled Blue Lagoon Mojito & Royal Badam Thandai',
            'Live Charcoal Chicken Tangdi Kebab (succulent marinated drumsticks)',
            'Crispy Amritsari Fish Fry with mint tartar dip',
            'Live Paneer Malai Tikka with bell peppers & onions',
            'Golden Crispy Chilli Pepper Babycorn & Veg Manchurian'
          ]
        },
        {
          title: 'Royal Main Course & Handi Biryani',
          items: [
            'Authentic Royal Hyderabadi Mutton Dum Biryani cooked in sealed clay handis',
            'Special Hyderabadi Chicken Dum Biryani with caramelized onions',
            'Nizami Paneer Dum Biryani for vegetarian guests',
            'Authentic Mirchi Ka Salan & Thick Cucumber Boondi Raita',
            'Signature Dal Bukhara (simmered overnight on slow coals) & Fragrant Ghee Bagara Rice'
          ]
        },
        {
          title: 'Live Tandoor Breads & Rich Curries',
          items: [
            'Live Butter Naan, Garlic Roti and Flaky Mughlai Parathas',
            'Rich Mughlai Butter Chicken Gravy',
            'Smoky Paneer Tikka Masala'
          ]
        },
        {
          title: 'Grand Dessert & Paan Buffet',
          items: [
            'Live Piping Hot Jalebi counter served with chilled Malai Rabri',
            'Traditional Hyderabadi Shahi Tukda with silver vark & dry fruits',
            'Premium Ice Cream Counter with 3 scoops (Belgian Chocolate, Kulfi, Kesar Pista)',
            'Traditional Sweet Banarasi Paan counter'
          ]
        },
        {
          title: 'Royal Hospitality & Setup',
          items: [
            'Full royal banquet setup with brass chafing dishes, food warmers & decor lights',
            'Premium porcelain/melamine dinnerware, cutlery and fabric napkins',
            '5 Uniformed banquet stewards, 2 live chefs and 1 dedicated event manager'
          ]
        }
      ]
    },
    {
      id: 'menu-night-2',
      category: 'night',
      mealSlot: 'Night Telugu Dinner',
      title: 'Rayalaseema & Telangana Ragi Sankati / Bagara Night',
      type: 'non-veg',
      price: 369,
      unit: 'guest',
      minGuests: 25,
      badge: 'Rustic Telugu Heritage',
      badgeColor: 'rose',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
      description: 'Celebrated Telugu dinner feast with hot Telangana Bagara Rice, live Ragi Sankati with pure cow ghee and authentic regional curries.',
      dishes: [
        'Aromatic Telangana Bagara Rice with Pure Desi Ghee',
        'Hot Live Ragi Sankati Balls with Ghee Dip',
        'Rayalaseema Natukodi (Country Chicken) Pulusu',
        'Mutton Dalcha Gravy / Gutti Vankaya Kura',
        'Hot Mirchi Bajji with Lemon & Raw Onions',
        'Tawa Phulkas with Butter',
        'Andhra Miriyala Pepper Rasam & Steamed Rice',
        'Traditional Junnu (Colostrum Milk Cake) & Bobbatlu',
        'Creamy Perugu Annam (Curd Rice) with Pomegranate'
      ],
      sections: [
        {
          title: 'Rice & Regional Specialties',
          items: [
            'Fragrant Telangana Bagara Rice cooked with whole spices and pure cow ghee',
            'Hot Ragi Sankati (Finger millet balls) served with generous pure ghee crater',
            'Steamed Rice with Andhra Tomato Pepper Rasam'
          ]
        },
        {
          title: 'Authentic Regional Curries',
          items: [
            'Spicy Rayalaseema Natukodi (Country Chicken) Pulusu',
            'Traditional Hyderabadi Mutton Dalcha with chana dal and bottle gourd',
            'Gutti Vankaya (Stuffed Baby Brinjal) Gravy',
            'Crispy Potato & Dondakaya Vepudu'
          ]
        },
        {
          title: 'Starters & Crisps',
          items: [
            'Fresh Hot Mirchi Bajji with diced raw onions and fresh lemon',
            'Spicy Chicken Vepudu / Crispy Corn Pepper Fry',
            'Homemade Biyyapu Vadiyalu and Appadam'
          ]
        },
        {
          title: 'Telugu Heritage Desserts',
          items: [
            'Authentic Junnu (Traditional Colostrum Milk Pudding)',
            'Warm Desi Ghee Bobbatlu (Puran Poli)',
            'Thick Cooling Perugu Annam (Curd Rice) with fresh pomegranate seeds'
          ]
        },
        {
          title: 'Service Inclusions',
          items: [
            'Traditional earthen clay pot buffet setup with brass laddles',
            'Banana leaf service plates & complete catering support'
          ]
        }
      ]
    },
    {
      id: 'menu-night-3',
      category: 'night',
      mealSlot: 'Night Party Meal Box',
      title: 'Midnight Party Biryani Dinner Box',
      type: 'non-veg',
      price: 249,
      unit: 'box',
      minGuests: 10,
      badge: 'House Party & Sangeet Box',
      badgeColor: 'blue',
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
      description: 'Piping hot individual party dinner box delivered on demand for late-night house parties, farewells and sangeet celebrations.',
      dishes: [
        'Royal Hyderabadi Chicken Dum Biryani / Paneer Biryani',
        '2 Tandoori Chicken Tikka Pieces / Crispy Spring Rolls',
        'Slow-cooked Mirchi Ka Salan & Cucumber Raita',
        '2 Soft Ghee Phulkas with Paneer Butter Masala',
        '2 Hot Gulab Jamun in Sugar Syrup',
        'Cutlery Kit, Napkins & Mouth Freshener'
      ],
      sections: [
        {
          title: 'Dinner Box Elements',
          items: [
            'Aged Basmati Hyderabadi Chicken Dum Biryani (Veg alternative: Paneer Dum Biryani)',
            '2 Tandoori Chicken Tikka Pieces (Veg alternative: Golden Veg Spring Rolls)',
            '2 Soft Whole Wheat Ghee Phulkas with rich Paneer Butter Masala',
            'Authentic Mirchi Ka Salan and creamy Cucumber Raita cups'
          ]
        },
        {
          title: 'Dessert & Mouth Freshener',
          items: [
            '2 Warm Gulab Jamuns in cardamom sugar syrup',
            'Sweet Mitha Supari & Mouth Freshener'
          ]
        },
        {
          title: 'Insulated Packaging',
          items: [
            'Heat-retaining insulated party box keeps meals steaming hot for 3 hours',
            'Biodegradable wooden cutlery, paper napkins and wet wipes included'
          ]
        }
      ]
    }
  ];

  // Filtered menus according to active category and dietary preference
  const filteredMenus = allCateringMenus.filter((m) => {
    const matchesCategory = m.category === activeMenuMealTab;
    if (!matchesCategory) return false;
    if (menuDietFilter === 'veg') return m.type === 'veg';
    if (menuDietFilter === 'non-veg') return m.type === 'non-veg';
    return true;
  });

  // Packages for Hero Section (Delivery Box, Meal Box, Catering)
  const packages = [
    {
      id: 'delivery-box',
      title: 'DELIVERY BOX',
      subtitle: 'for party events',
      tag: '10 - 50 guests',
      price: 249,
      minGuests: 10,
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
      items: [
        'Paneer Tikka / Veg Manchurian',
        'Special Hyderabadi Dum Biryani',
        'Mirchi Ka Salan & Cucumber Raita',
        'Tawa Butter Phulka (2 pcs)',
        'Paneer Butter Masala',
        'Hot Gulab Jamun (2 pcs)',
        'Plates, Spoons & Wet Wipes Included'
      ]
    },
    {
      id: 'meal-box',
      title: 'MEAL BOX',
      subtitle: 'for corporates',
      tag: 'Min. 15 boxes',
      price: 189,
      minGuests: 15,
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
      items: [
        '2 Soft Ghee Phulkas / Rotis',
        'Fragrant Jeera / Steamed Rice',
        'Dal Tadka / Dal Makhani',
        'Seasonal Veg Curry / Paneer',
        'Fresh Curd, Pickle & Salad',
        'Dessert of the Day (Sweet)',
        'Eco-Friendly Compartment Meal Tray'
      ]
    },
    {
      id: 'catering',
      title: 'CATERING',
      subtitle: 'for large events',
      tag: '50 - 2000+ guests',
      price: 499,
      minGuests: 50,
      image: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=600&q=80',
      items: [
        'Welcome Drinks (Badam Milk & Tender Coconut)',
        '3 Live Tandoor Starters',
        'Royal Hyderabadi Dum Biryani (Live Handi)',
        'Assorted Breads & 2 Curries (Paneer / Kofta)',
        'Pulao, Dal Fry, Rasam & Curd Rice',
        '2 Traditional Sweets & Ice Cream Counter',
        'Chafing Dishes, Buffets, Serving Staff & Cutlery'
      ]
    }
  ];

  const customerReviews = [
    {
      id: 1,
      name: 'Madhu S.',
      location: 'Madhapur, Hyderabad',
      badge: 'Birthday Celebration (35 Guests)',
      initial: 'MS',
      text: 'The Delivery Box for my daughter’s birthday party was outstanding. Steaming hot dum biryani, fresh paneer curry, and the eco-packaging made serving 35 guests completely stress-free!'
    },
    {
      id: 2,
      name: 'Divya Teja',
      location: 'Kondapur, Hyderabad',
      badge: 'Corporate Lunch (60 Boxes)',
      initial: 'DT',
      text: 'We ordered 60 meal boxes for an office workshop at Hitec City. Everything was warm, neat, individually sealed with cutlery, and delivered right on time.'
    },
    {
      id: 3,
      name: 'Ramesh Varma',
      location: 'Jubilee Hills, Hyderabad',
      badge: 'Housewarming Catering (150 Guests)',
      initial: 'RV',
      text: 'Sumadhura Caterers handled our traditional housewarming banquet. The live counter jalebis, banana leaf setup, and courteous staff made the function memorable.'
    }
  ];

  // Smooth scroll to Menu Explorer section
  const handleBrowseAllMenus = (category = 'morning') => {
    setActiveMenuMealTab(category);
    setTimeout(() => {
      const el = document.getElementById('all-menus-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  const handleOpenEventModal = (preselected = null) => {
    if (preselected) {
      setSelectedPackage(preselected);
      setGuestCount(preselected.minGuests || 25);
    } else {
      setSelectedPackage(allCateringMenus[0]);
    }
    setEventStep(1);
    setIsEventModalOpen(true);
  };

  // WhatsApp inquiry from Event wizard
  const handleWhatsAppInquiry = () => {
    const pkg = selectedPackage || allCateringMenus[0];
    const total = (pkg.price || 249) * guestCount;
    const msg = `Hello Sumadhura Caterers! 🍛🎉\n\nI want to book catering in Hyderabad:\n- Selected Menu: ${pkg.title}\n- Meal Time Slot: ${selectedMealTime}\n- Food Preference: ${selectedPreference}\n- Expected Guests: ${guestCount}\n- Target Date: ${eventDate || 'Upcoming Weekend'}\n- Estimated Budget: ₹${total.toLocaleString('en-IN')} (₹${pkg.price}/${pkg.unit || 'guest'})\n\nPlease share the complete menu details and confirm availability!`;
    const encoded = encodeURIComponent(msg);
    window.open(`https://wa.me/919121288450?text=${encoded}`, '_blank');
    showToast('Connecting with Sumadhura Catering Desk on WhatsApp!');
    setIsEventModalOpen(false);
  };

  // WhatsApp booking for a specific menu card
  const handleBookMenuOnWhatsApp = (menu) => {
    const msg = `Hello Sumadhura Caterers! 🍛\n\nI am interested in booking this catering menu:\n- Menu: ${menu.title}\n- Meal Time: ${menu.mealSlot}\n- Rate: ₹${menu.price} per ${menu.unit}\n- Min Guests: ${menu.minGuests}\n- Preference: ${menu.type === 'veg' ? 'Pure Veg' : 'Non-Veg Included'}\n\nPlease share the sample menu card and booking dates!`;
    const encoded = encodeURIComponent(msg);
    window.open(`https://wa.me/919121288450?text=${encoded}`, '_blank');
    showToast(`Connecting for ${menu.title} on WhatsApp!`);
  };

  // Pre-fill enquiry with this menu
  const handleCustomiseMenu = (menu) => {
    setEnquiryForm({
      ...enquiryForm,
      mealTime: menu.mealSlot.includes('Breakfast')
        ? 'Breakfast'
        : menu.mealSlot.includes('Lunch')
        ? 'Lunch'
        : menu.mealSlot.includes('Snacks')
        ? 'High Tea & Snacks'
        : 'Dinner',
      preference: menu.type === 'veg' ? 'Pure Vegetarian' : 'Both Veg & Non-Veg',
      budgetPerPlate: `₹${menu.price} / ${menu.unit}`,
      notes: `Interested in customized version of: ${menu.title}`
    });
    setIsEnquirySubmitted(false);
    setIsEnquiryModalOpen(true);
    setSelectedMenuDetail(null);
  };

  return (
    <div className="min-h-screen bg-[#FAF5EC]/30 text-slate-900 pb-28 w-full overflow-x-hidden">
      {/* ========================================================= */}
      {/* 1. HERO TOP SECTION: 100% FULL WIDTH COVER (EDGE-TO-EDGE) */}
      {/* ========================================================= */}
      <section className="w-full bg-gradient-to-b from-[#2B0307] via-[#3E040B] to-[#55060E] text-white py-6 sm:py-8 lg:py-12 px-4 sm:px-8 lg:px-12 relative overflow-hidden">
        {/* Subtle Decorative Golden Ambient Lighting */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-rose-900/30 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto space-y-6 lg:space-y-8 relative z-10">
          {/* Top Bar: Location, Tier Badge, Support Desk & Quick Enquiry */}
          <div className="flex items-center justify-between gap-3 pb-4 lg:pb-6 border-b border-white/10">
            {/* User Avatar + Location */}
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-amber-200 shadow-xs">
                <Users className="w-4 h-4 lg:w-5 lg:h-5" />
              </div>
              <button
                type="button"
                onClick={() => setIsLocationModalOpen?.(true)}
                className="text-left cursor-pointer group"
              >
                <div className="flex items-center gap-1 text-xs sm:text-sm lg:text-base font-black text-white group-hover:text-amber-300">
                  <span>Balapur</span>
                  <ChevronDown className="w-3.5 h-3.5 text-amber-300" />
                </div>
                <div className="text-[10px] sm:text-xs text-amber-200/80 font-medium">Hyderabad</div>
              </button>
            </div>

            {/* Right: Tier Badge + Headphone Support Icon + Catering Enquiry Button */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white text-[10px] sm:text-xs font-black shadow-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                <span>0 Tier</span>
                <Lock className="w-2.5 h-2.5 text-amber-300 ml-0.5" />
              </div>

              <a
                href="tel:+919121288450"
                title="Call Catering Desk"
                className="flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors cursor-pointer text-[10px] sm:text-xs font-bold shadow-xs active:scale-95"
              >
                <Headphones className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
                <span className="hidden sm:inline">Desk</span>
              </a>

              {/* Prominent Catering Enquiry Button in Top Bar */}
              <button
                type="button"
                onClick={() => {
                  setIsEnquirySubmitted(false);
                  setIsEnquiryModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-1.5 rounded-full bg-gradient-to-r from-[#F5A623] to-[#E09215] hover:brightness-105 active:scale-95 text-[#3D040A] font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer border border-amber-300/80"
              >
                <ClipboardList className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#3D040A]" />
                <span>Enquiry</span>
              </button>
            </div>
          </div>

          {/* ======================================================= */}
          {/* HERO SLIDE 1: 3 CATEGORY CARDS                           */}
          {/* ======================================================= */}
          {heroSlide === 0 && (
            <div className="space-y-6 lg:space-y-8 animate-in fade-in duration-300">
              {/* Headline */}
              <div className="text-center space-y-1 max-w-2xl mx-auto">
                <h2 className="text-2xl sm:text-3xl lg:text-5xl font-black text-[#F5A623] tracking-tight font-serif drop-shadow-sm">
                  Hyderabad’s favourite
                </h2>
                <div className="relative inline-block">
                  <p className="text-base sm:text-2xl lg:text-3xl font-extrabold text-white">
                    bulk food delivery app!
                  </p>
                  {/* Curved yellow underline */}
                  <svg
                    className="w-44 sm:w-60 lg:w-72 h-2.5 sm:h-3.5 text-[#F5A623] mx-auto mt-0.5"
                    viewBox="0 0 200 12"
                    fill="none"
                  >
                    <path
                      d="M3 9C60 2 140 2 197 9"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>

              {/* 3 Cards in a row - Generous Desktop Spacing */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 lg:gap-8 pt-2">
                {packages.map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => handleOpenEventModal(cat)}
                    className="group rounded-3xl bg-[#3B040B]/90 hover:bg-[#4D060E] border border-amber-400/25 hover:border-amber-400/60 p-4 sm:p-5 lg:p-6 flex flex-col justify-between transition-all duration-300 cursor-pointer shadow-xl hover:shadow-2xl hover:-translate-y-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm sm:text-base lg:text-lg font-black tracking-wide text-white leading-tight">
                          {cat.title}
                        </h3>
                        <p className="text-xs sm:text-sm italic font-serif text-amber-200/85 leading-tight mt-0.5">
                          {cat.subtitle}
                        </p>
                        <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] lg:text-xs font-bold text-amber-300">
                          {cat.tag}
                        </span>
                      </div>
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-[#7D0A14] group-hover:bg-[#F5A623] group-hover:text-[#3D040A] flex items-center justify-center shrink-0 shadow-md transition-colors">
                        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 font-bold" />
                      </div>
                    </div>

                    {/* Dish in oval cream background */}
                    <div className="my-4 sm:my-5 lg:my-6 flex items-center justify-center">
                      <div className="w-44 h-28 sm:w-48 sm:h-32 lg:w-64 lg:h-40 rounded-[50%_/_40%] bg-gradient-to-b from-[#FDFBF7] to-[#F5ECE1] p-1.5 sm:p-2.5 flex items-center justify-center overflow-hidden border-2 border-amber-200/60 shadow-inner group-hover:scale-105 transition-transform duration-300">
                        <img
                          src={cat.image}
                          alt={cat.title}
                          className="w-full h-full object-cover rounded-[50%_/_40%] drop-shadow-md"
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between text-center">
                      <span className="text-xs sm:text-sm text-amber-100/70 font-medium">Starting from</span>
                      <span className="text-xs sm:text-base font-black text-amber-300">
                        ₹{cat.price} <span className="text-[10px] text-white/70 font-normal">/ guest</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Dots indicator [ —  • ] */}
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setHeroSlide(0)}
                  className="w-8 h-2 rounded-full bg-[#F5A623] cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => setHeroSlide(1)}
                  className="w-2 h-2 rounded-full bg-white/40 hover:bg-white/70 cursor-pointer transition-colors"
                />
              </div>

              {/* Bottom Strip: "Min. 10 guests | Live in Hyderabad" + Custom Enquiry Link */}
              <div className="text-center pt-1 space-y-2">
                <span className="text-xs sm:text-sm lg:text-base font-bold text-amber-200/90 tracking-wide px-5 py-1.5 rounded-full bg-black/40 border border-white/10 inline-block backdrop-blur-xs">
                  Min. 10 guests <span className="text-white/40 mx-2.5">|</span> Live in Hyderabad
                </span>
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEnquirySubmitted(false);
                      setIsEnquiryModalOpen(true);
                    }}
                    className="text-xs sm:text-sm text-amber-200/90 hover:text-amber-300 font-bold inline-flex items-center gap-1.5 hover:underline cursor-pointer"
                  >
                    <span>Planning a grand wedding or custom corporate gala?</span>
                    <span className="text-[#F5A623] font-black underline flex items-center gap-1">
                      Send Custom Enquiry <ArrowRight className="w-3.5 h-3.5 inline" />
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================= */}
          {/* HERO SLIDE 2: ORDER ITEMS BY KG                          */}
          {/* ======================================================= */}
          {heroSlide === 1 && (
            <div className="py-4 lg:py-6 space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6 lg:gap-12 max-w-5xl mx-auto">
                {/* Left Text */}
                <div className="space-y-3 lg:space-y-4 md:max-w-[55%] text-center md:text-left">
                  <span className="px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-[10px] lg:text-xs font-black uppercase tracking-wider border border-amber-400/30 inline-block">
                    NEW FEATURE
                  </span>
                  <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white font-serif leading-tight">
                    Order <span className="text-[#F5A623]">Items by Kg</span>
                  </h2>
                  <p className="text-xs sm:text-base lg:text-lg text-amber-100/90 font-medium leading-relaxed">
                    Pick individual bulk items, authentic curries, pulavs & sweets in the exact kg quantity you need for your celebration.
                  </p>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => handleBrowseAllMenus('afternoon')}
                      className="px-6 py-3 rounded-full bg-[#F5A623] hover:bg-[#E09215] text-[#3D040A] text-sm sm:text-base font-black shadow-xl inline-flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
                    >
                      <span>Explore Item by Kg & Menus</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEnquirySubmitted(false);
                        setIsEnquiryModalOpen(true);
                      }}
                      className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border-2 border-amber-300/60 text-white text-sm sm:text-base font-bold shadow-lg inline-flex items-center gap-2 cursor-pointer transition-all active:scale-95 backdrop-blur-xs"
                    >
                      <ClipboardList className="w-4 h-4 text-amber-300" />
                      <span>Catering Enquiry</span>
                    </button>
                  </div>
                </div>

                {/* Right Biryani Handi with "2 kg Biryani" floating badge */}
                <div className="relative flex items-center justify-center shrink-0">
                  <div className="absolute -top-3 right-3 px-3.5 py-1.5 bg-white text-[#7D0A14] text-xs sm:text-sm font-black rounded-xl shadow-xl border border-amber-200 z-10">
                    2 kg Biryani
                  </div>
                  <div className="w-48 h-40 sm:w-64 sm:h-52 lg:w-80 lg:h-64 rounded-full overflow-hidden border-4 border-amber-300/60 shadow-2xl">
                    <img
                      src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80"
                      alt="Biryani by Kg"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Dots indicator [ •  — ] */}
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setHeroSlide(0)}
                  className="w-2 h-2 rounded-full bg-white/40 hover:bg-white/70 cursor-pointer transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setHeroSlide(1)}
                  className="w-8 h-2 rounded-full bg-[#F5A623] cursor-pointer"
                />
              </div>

              {/* Bottom Strip: "Min. 5 guests | Live in Hyderabad" */}
              <div className="text-center pt-1 space-y-2">
                <span className="text-xs sm:text-sm lg:text-base font-bold text-amber-200/90 tracking-wide px-5 py-1.5 rounded-full bg-black/40 border border-white/10 inline-block backdrop-blur-xs">
                  Min. 5 guests <span className="text-white/40 mx-2.5">|</span> Live in Hyderabad
                </span>
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEnquirySubmitted(false);
                      setIsEnquiryModalOpen(true);
                    }}
                    className="text-xs sm:text-sm text-amber-200/90 hover:text-amber-300 font-bold inline-flex items-center gap-1.5 hover:underline cursor-pointer"
                  >
                    <span>Need specific bulk kg quantities or customized menu?</span>
                    <span className="text-[#F5A623] font-black underline flex items-center gap-1">
                      Enquire with Chef <ArrowRight className="w-3.5 h-3.5 inline" />
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. "START HERE" SEPARATOR & BROWSE ALL MENUS (FULL WIDTH) */}
      {/* ========================================================= */}
      <section className="w-full bg-[#FAF5EC]/50 py-6 sm:py-8 lg:py-10 px-4 sm:px-8 border-b border-[#EDE1D1]">
        <div className="max-w-7xl mx-auto space-y-5">
          <div className="relative flex items-center justify-center max-w-xl mx-auto">
            <div className="border-t border-[#E8DDCF] w-full" />
            <div className="absolute bg-[#FAF5EC] px-4 text-xs sm:text-sm font-black text-slate-700 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
              <span>Start here</span>
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
            </div>
          </div>

          {/* Primary Action Buttons: Browse all menus & Send Enquiry */}
          <div className="max-w-xl mx-auto pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleBrowseAllMenus('morning')}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-white via-[#FAF5EC] to-white hover:from-white hover:to-white border-2 border-rose-200/80 hover:border-[#7D0A14] text-[#7D0A14] font-black text-sm sm:text-base shadow-sm hover:shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer group active:scale-98"
            >
              <span>Browse all menus</span>
              <div className="w-6 h-6 rounded-full bg-[#7D0A14] text-white flex items-center justify-center group-hover:translate-x-1 transition-transform shadow-xs">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsEnquirySubmitted(false);
                setIsEnquiryModalOpen(true);
              }}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#7D0A14] to-[#55060E] hover:from-[#60060E] hover:to-[#3E040B] text-white font-black text-sm sm:text-base shadow-md hover:shadow-xl transition-all flex items-center justify-center gap-2.5 cursor-pointer active:scale-98 border border-[#91131E]"
            >
              <ClipboardList className="w-4 h-4 text-amber-300" />
              <span>Send Catering Enquiry</span>
            </button>
          </div>

          {/* Direct 4 Meal-Time Pills: Morning, Afternoon, Snacks, Night */}
          <div className="max-w-4xl mx-auto pt-3">
            <div className="text-center mb-3">
              <span className="text-xs sm:text-sm font-bold text-slate-600">
                Or jump directly to a meal time to view available menus:
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
              {mealCategories.map((meal) => (
                <button
                  key={meal.id}
                  type="button"
                  onClick={() => handleBrowseAllMenus(meal.id)}
                  className={`p-3 rounded-2xl border transition-all text-left flex items-center gap-3 cursor-pointer ${
                    activeMenuMealTab === meal.id
                      ? 'bg-white border-[#7D0A14] shadow-md ring-2 ring-[#7D0A14]/20'
                      : 'bg-white/80 border-[#E8DDCF] hover:bg-white hover:border-slate-300 shadow-2xs'
                  }`}
                >
                  <span className="text-2xl sm:text-3xl shrink-0 p-1.5 rounded-xl bg-amber-50 border border-amber-200">
                    {meal.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
                      {meal.name}
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-[#7D0A14] font-bold truncate">
                      {meal.slot}
                    </div>
                    <div className="text-[9px] text-slate-500 font-medium truncate">
                      {meal.time}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2.5. ALL AVAILABLE MENUS EXPLORER (MORNING, AFTERNOON, SNACKS, NIGHT) */}
      {/* ================================================================= */}
      <section
        id="all-menus-section"
        className="w-full bg-[#FAF5EC]/30 py-10 sm:py-14 lg:py-16 px-4 sm:px-8 border-b border-[#EDE1D1] scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Section Header */}
          <div className="text-center space-y-2 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#7D0A14]/10 text-[#7D0A14] text-xs font-black uppercase tracking-wider border border-[#7D0A14]/20">
              <Sparkles className="w-3.5 h-3.5 text-[#7D0A14]" />
              <span>Full Catering Menu Catalog</span>
            </div>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 font-serif tracking-tight">
              All Available Menus for Your Event
            </h2>
            <p className="text-xs sm:text-base text-slate-600 font-medium">
              Authentic recipes prepared in 100% pure cow desi ghee. Select your timing below to explore itemized morning tiffins, afternoon feasts, evening high-tea snacks, and royal night banquets.
            </p>
          </div>

          {/* 4 Time-Slot Category Tabs */}
          <div className="flex items-center justify-start sm:justify-center overflow-x-auto no-scrollbar gap-2 sm:gap-3 pb-2 pt-1">
            {mealCategories.map((meal) => {
              const isActive = activeMenuMealTab === meal.id;
              return (
                <button
                  key={meal.id}
                  type="button"
                  onClick={() => setActiveMenuMealTab(meal.id)}
                  className={`px-4 sm:px-6 py-3 rounded-2xl flex items-center gap-2.5 font-black text-xs sm:text-sm shrink-0 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#7D0A14] text-white shadow-lg shadow-red-950/20 scale-[1.02]'
                      : 'bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 border border-slate-200 shadow-2xs'
                  }`}
                >
                  <span className="text-lg sm:text-xl">{meal.icon}</span>
                  <div className="text-left">
                    <div className="leading-tight">{meal.name} ({meal.slot})</div>
                    <div className={`text-[10px] font-medium leading-none mt-0.5 ${isActive ? 'text-amber-200' : 'text-slate-400'}`}>
                      {meal.time}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Dietary Filter Buttons & Active Slot Banner */}
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EDE1D1] shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Active Slot Description */}
            <div className="flex items-center gap-3 text-left w-full md:w-auto">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center shrink-0 text-xl">
                {mealCategories.find((c) => c.id === activeMenuMealTab)?.icon}
              </div>
              <div>
                <div className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-2">
                  <span>Available {mealCategories.find((c) => c.id === activeMenuMealTab)?.name} Menus</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-[#7D0A14] text-[10px] font-black">
                    {mealCategories.find((c) => c.id === activeMenuMealTab)?.time}
                  </span>
                </div>
                <div className="text-[11px] sm:text-xs text-slate-500 font-medium">
                  {mealCategories.find((c) => c.id === activeMenuMealTab)?.tagline}
                </div>
              </div>
            </div>

            {/* Veg / Non-Veg / All Filter */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl w-full sm:w-auto justify-center">
              <button
                type="button"
                onClick={() => setMenuDietFilter('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  menuDietFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs font-black'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Menus ({allCateringMenus.filter((m) => m.category === activeMenuMealTab).length})
              </button>
              <button
                type="button"
                onClick={() => setMenuDietFilter('veg')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  menuDietFilter === 'veg'
                    ? 'bg-emerald-600 text-white shadow-xs font-black'
                    : 'text-emerald-800 hover:text-emerald-950'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-300 inline-block" />
                <span>Pure Veg</span>
              </button>
              <button
                type="button"
                onClick={() => setMenuDietFilter('non-veg')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  menuDietFilter === 'non-veg'
                    ? 'bg-rose-600 text-white shadow-xs font-black'
                    : 'text-rose-800 hover:text-rose-950'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-rose-300 inline-block" />
                <span>Non-Veg</span>
              </button>
            </div>
          </div>

          {/* Menus Grid (3 Columns on Desktop) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredMenus.map((menu) => (
              <div
                key={menu.id}
                className="bg-white rounded-3xl border border-[#EDE1D1] hover:border-amber-400/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  {/* Card Image Banner */}
                  <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-100">
                    <img
                      src={menu.image}
                      alt={menu.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    {/* Top Badges: Veg/Non-Veg & Bestseller */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wider backdrop-blur-md shadow-xs flex items-center gap-1.5 ${
                          menu.type === 'veg'
                            ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-400/40'
                            : 'bg-rose-950/80 text-rose-300 border border-rose-400/40'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            menu.type === 'veg' ? 'bg-emerald-400' : 'bg-rose-400'
                          }`}
                        />
                        <span>{menu.type === 'veg' ? 'Pure Veg' : 'Non-Veg'}</span>
                      </span>

                      <span className="px-2.5 py-1 rounded-full bg-amber-500/90 text-amber-950 font-black text-[10px] sm:text-[11px] uppercase tracking-wider shadow-md backdrop-blur-xs">
                        {menu.badge}
                      </span>
                    </div>

                    {/* Bottom Image Info: Price & Min Guests */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                      <div>
                        <div className="text-[10px] text-amber-200 uppercase font-black tracking-wider">
                          {menu.mealSlot}
                        </div>
                        <div className="text-xl sm:text-2xl font-black text-white font-serif drop-shadow-md">
                          ₹{menu.price}{' '}
                          <span className="text-xs font-normal text-amber-100">
                            / {menu.unit}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] px-2.5 py-1 rounded-full bg-black/50 text-white font-bold backdrop-blur-xs border border-white/20">
                        Min. {menu.minGuests} {menu.unit === 'box' ? 'boxes' : 'guests'}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 space-y-4">
                    <div>
                      <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-[#7D0A14] transition-colors leading-snug">
                        {menu.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed line-clamp-2">
                        {menu.description}
                      </p>
                    </div>

                    {/* Highlighted Dish Items Preview */}
                    <div className="space-y-1.5 pt-1">
                      <div className="text-[11px] uppercase tracking-wider font-black text-slate-500 flex items-center justify-between">
                        <span>Includes {menu.dishes.length} Featured Items:</span>
                        <span className="text-[#7D0A14] font-bold">100% Pure Ghee</span>
                      </div>
                      <div className="space-y-1 bg-[#FAF5EC]/60 p-3 rounded-2xl border border-[#EDE1D1]">
                        {menu.dishes.slice(0, 4).map((dish, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs font-semibold text-slate-800">
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span className="line-clamp-1">{dish}</span>
                          </div>
                        ))}
                        {menu.dishes.length > 4 && (
                          <div className="text-[11px] text-[#7D0A14] font-bold pt-0.5 flex items-center gap-1 cursor-pointer hover:underline" onClick={() => setSelectedMenuDetail(menu)}>
                            <span>+ {menu.dishes.length - 4} more items, desserts & beverages</span>
                            <ArrowRight className="w-3 h-3" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-5 pt-0 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedMenuDetail(menu)}
                      className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                    >
                      <Info className="w-3.5 h-3.5 text-slate-600" />
                      <span>Full Menu</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCustomiseMenu(menu)}
                      className="py-2.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-[#7D0A14] text-xs font-black transition-colors flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                    >
                      <ClipboardList className="w-3.5 h-3.5 text-[#7D0A14]" />
                      <span>Customise</span>
                    </button>
                  </div>

                  {/* Primary WhatsApp Booking Button */}
                  <button
                    type="button"
                    onClick={() => handleBookMenuOnWhatsApp(menu)}
                    className="w-full py-3 rounded-2xl bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs sm:text-sm font-black shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Book on WhatsApp (₹{menu.price}/{menu.unit})</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Help Strip */}
          <div className="text-center pt-4">
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              Want to mix & match items from different menus or add live chaat / sweet counters?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsEnquirySubmitted(false);
                  setIsEnquiryModalOpen(true);
                }}
                className="text-[#7D0A14] font-black underline hover:text-[#55060E] cursor-pointer inline-flex items-center gap-1 ml-1"
              >
                <span>Talk to our Banquet Chef</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. SOCIAL PROOF & STATS BANNER (FULL WIDTH)               */}
      {/* ========================================================= */}
      <section className="w-full bg-white py-8 sm:py-12 lg:py-16 px-4 sm:px-8 border-b border-[#EDE1D1] text-center">
        <div className="max-w-7xl mx-auto space-y-6 lg:space-y-8">
          {/* Golden Laurel Wreath with 2,70,000 Guests Served */}
          <div className="flex flex-col items-center justify-center">
            <div className="flex items-center justify-center gap-3">
              <svg className="w-8 h-10 sm:w-11 sm:h-14 text-amber-500" viewBox="0 0 36 48" fill="currentColor">
                <path d="M18 4C14 10 8 16 3 20C10 21 16 19 18 16C15 22 10 27 3 31C10 31 16 29 18 26C15 32 10 38 4 41C12 40 18 36 20 32C19 37 15 43 10 46C18 45 23 39 25 34C24 40 21 45 17 48C25 46 29 39 31 32C30 38 28 43 24 47C32 43 35 34 36 26C32 28 28 29 25 28C29 22 31 14 30 7C26 12 21 15 18 16C21 10 22 4 20 0C17 5 15 10 13 15C15 9 15 4 13 0C11 5 9 10 8 15C11 10 12 5 11 1C8 6 6 12 6 18C10 16 14 13 18 4Z" />
              </svg>

              <div className="text-3xl sm:text-5xl lg:text-6xl font-black text-[#A66F17] font-serif tracking-tight">
                2,70,000
              </div>

              <svg className="w-8 h-10 sm:w-11 sm:h-14 text-amber-500 -scale-x-100" viewBox="0 0 36 48" fill="currentColor">
                <path d="M18 4C14 10 8 16 3 20C10 21 16 19 18 16C15 22 10 27 3 31C10 31 16 29 18 26C15 32 10 38 4 41C12 40 18 36 20 32C19 37 15 43 10 46C18 45 23 39 25 34C24 40 21 45 17 48C25 46 29 39 31 32C30 38 28 43 24 47C32 43 35 34 36 26C32 28 28 29 25 28C29 22 31 14 30 7C26 12 21 15 18 16C21 10 22 4 20 0C17 5 15 10 13 15C15 9 15 4 13 0C11 5 9 10 8 15C11 10 12 5 11 1C8 6 6 12 6 18C10 16 14 13 18 4Z" />
              </svg>
            </div>
            <div className="text-xs sm:text-sm lg:text-base font-bold text-slate-500 mt-1 uppercase tracking-wider">
              Guests served in Hyderabad
            </div>
          </div>

          {/* 3 Metric Columns: 7000+ | 4.3 | 85% */}
          <div className="grid grid-cols-3 gap-4 sm:gap-8 pt-4 border-t border-slate-100 max-w-2xl mx-auto">
            <div>
              <div className="text-xl sm:text-3xl lg:text-4xl font-black text-[#3D040A]">7000+</div>
              <div className="text-xs sm:text-sm text-slate-500 font-semibold mt-1">Events catered</div>
            </div>
            <div className="border-x border-slate-100 px-3">
              <div className="text-xl sm:text-3xl lg:text-4xl font-black text-[#7D0A14] flex items-center justify-center gap-1">
                <span>4.3</span>
                <Star className="w-4 h-4 sm:w-5 sm:h-5 fill-amber-400 text-amber-400 inline" />
              </div>
              <div className="text-xs sm:text-sm text-slate-500 font-semibold mt-1">Rated on Google</div>
            </div>
            <div>
              <div className="text-xl sm:text-3xl lg:text-4xl font-black text-emerald-700">85%</div>
              <div className="text-xs sm:text-sm text-slate-500 font-semibold mt-1">Satisfied customers</div>
            </div>
          </div>

          {/* 3 Trust Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 pt-3 max-w-lg mx-auto">
            <span className="px-4 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs sm:text-sm font-bold border border-slate-200 shadow-2xs">
              100% hygiene
            </span>
            <span className="px-4 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs sm:text-sm font-bold border border-slate-200 shadow-2xs">
              Quality Checked
            </span>
            <span className="px-4 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs sm:text-sm font-bold border border-slate-200 shadow-2xs">
              Quantity Assured
            </span>
            <button
              type="button"
              onClick={() => handleBrowseAllMenus('morning')}
              className="w-8 h-8 rounded-full bg-[#7D0A14] text-white flex items-center justify-center shrink-0 cursor-pointer hover:bg-[#60060E] transition-colors shadow-xs"
              title="Browse menus"
            >
              <ChevronRight className="w-4 h-4 font-bold" />
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3.5. CUSTOM EVENT & WEDDING CATERING ENQUIRY BANNER        */}
      {/* ========================================================= */}
      <section className="w-full bg-gradient-to-r from-[#2B0307] via-[#4A060C] to-[#2B0307] text-white py-10 sm:py-14 px-4 sm:px-8 border-y border-amber-500/20 relative overflow-hidden">
        <div className="absolute top-0 right-1/4 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10">
          <div className="space-y-3.5 text-center lg:text-left max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-black uppercase tracking-wider border border-amber-400/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Custom Banquets & Celebrations</span>
            </div>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white font-serif leading-tight">
              Planning a Wedding, Birthday Party or Corporate Feast?
            </h3>
            <p className="text-xs sm:text-sm lg:text-base text-amber-100/90 leading-relaxed font-medium">
              Get an instant customized catering proposal with live cooking counters, traditional banana leaf service, or hot party meal boxes delivered fresh anywhere in Hyderabad.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[11px] sm:text-xs text-amber-200/90 font-bold">
              <div className="flex items-center gap-1.5 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Free Food Tasting</span>
              </div>
              <div className="flex items-center gap-1.5 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>100% Pure Desi Ghee</span>
              </div>
              <div className="flex items-center gap-1.5 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Live Tandoor & Chaat</span>
              </div>
              <div className="flex items-center gap-1.5 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Uniformed Service Staff</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsEnquirySubmitted(false);
                setIsEnquiryModalOpen(true);
              }}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#F5A623] to-[#E09215] hover:brightness-105 active:scale-95 text-[#3D040A] font-black text-sm sm:text-base shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-all border border-amber-300/80"
            >
              <ClipboardList className="w-4 h-4 text-[#3D040A]" />
              <span>Submit Catering Enquiry</span>
            </button>

            <button
              type="button"
              onClick={() => handleWhatsAppEnquiry()}
              className="px-6 py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20BD5A] active:scale-95 text-white font-black text-sm sm:text-base shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Catering Desk</span>
            </button>

            <a
              href="tel:+919121288450"
              className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all border border-white/20 text-center"
            >
              <PhoneCall className="w-3.5 h-3.5 text-amber-300" />
              <span>Direct Call: +91 91212 88450</span>
            </a>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. CUSTOMER REVIEWS: 3-COLUMN GRID ON DESKTOP (FULL WIDTH)*/}
      {/* ========================================================= */}
      <section className="w-full bg-[#FAF5EC]/30 py-8 sm:py-12 lg:py-16 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-4xl font-serif text-[#7D0A14]/30 leading-none">“</span>
              <h3 className="text-base sm:text-xl lg:text-2xl font-black text-slate-900">
                Hear what our customers are saying
              </h3>
            </div>
            <span className="text-xs sm:text-sm font-bold text-[#7D0A14] hidden sm:inline">
              Verified Hyderabad Hosts
            </span>
          </div>

          {/* Multi-column grid on desktop */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-8">
            {customerReviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white p-5 lg:p-6 rounded-3xl border border-[#EDE1D1] shadow-sm hover:shadow-md transition-shadow space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#7D0A14] text-amber-200 text-xs font-black flex items-center justify-center shadow-xs">
                        {rev.initial}
                      </div>
                      <div>
                        <div className="text-xs sm:text-sm font-black text-slate-800">{rev.name}</div>
                        <div className="text-[11px] text-slate-400">{rev.location}</div>
                      </div>
                    </div>
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed italic">
                    "{rev.text}"
                  </p>
                </div>
                <div className="pt-2.5 border-t border-slate-100 text-xs font-bold text-amber-800">
                  {rev.badge}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================== */}
      {/* 5. FLOATING CART BAR                                        */}
      {/* =========================================================== */}
      {totalCartCount > 0 && (
        <div className="fixed bottom-4 sm:bottom-6 left-0 right-0 z-40 px-4 pointer-events-none">
          <div className="max-w-md sm:max-w-xl mx-auto bg-white/95 backdrop-blur-md rounded-2xl p-2.5 sm:p-3 border border-slate-200 shadow-2xl flex items-center justify-between gap-3 pointer-events-auto animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl overflow-hidden border border-slate-200 shrink-0 shadow-2xs">
                <img
                  src="https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=150&q=80"
                  alt="Platter"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-black text-slate-800">
                  {totalCartCount} {totalCartCount === 1 ? 'Item' : 'Items'} in cart
                </div>
                <div className="text-[10px] sm:text-xs text-slate-500 font-semibold">
                  Review &amp; Checkout
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('cart')}
              className="px-5 py-2.5 rounded-xl bg-[#7D0A14] hover:bg-[#60060E] text-white text-xs sm:text-sm font-black flex items-center gap-1.5 shadow-md transition-colors cursor-pointer active:scale-95"
            >
              <span>Go to cart</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* =========================================================== */}
      {/* 6. "TELL US ABOUT YOUR EVENT" MODAL (STEP 1 & 2 WIZARD)     */}
      {/* =========================================================== */}
      {isEventModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs animate-in fade-in duration-200 p-0 sm:p-4"
          onClick={() => setIsEventModalOpen(false)}
        >
          <div
            className="bg-white rounded-t-[32px] sm:rounded-3xl max-w-lg w-full px-5 pt-3 pb-8 sm:p-7 space-y-4 shadow-2xl border border-slate-200 relative animate-in slide-in-from-bottom duration-250 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Sheet Drag Handle Pill */}
            <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto sm:hidden my-1" />

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  Tell us about your event
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  Step {eventStep} of 2 • Available {selectedMealTime} Menus & Instant Quote
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEventModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors active:scale-95"
                title="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* STEP 1: MEAL TIME & PREFERENCE */}
            {eventStep === 1 && (
              <div className="space-y-5 pt-1">
                {/* Select Meal Time */}
                <div>
                  <label className="text-xs font-black uppercase text-slate-500 tracking-wider block mb-2.5">
                    Select Meal Time
                  </label>
                  <div className="grid grid-cols-4 gap-2 sm:gap-3">
                    {mealCategories.map((m) => {
                      const isSelected = selectedMealTime === m.key;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSelectedMealTime(m.key)}
                          className={`p-2 sm:p-2.5 rounded-2xl flex flex-col items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#FFF9F2] border-[#7D0A14] text-[#7D0A14] shadow-sm ring-1.5 ring-[#7D0A14] scale-[1.02]'
                              : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center text-2xl transition-transform ${
                            isSelected ? 'scale-110 bg-white shadow-2xs' : 'bg-slate-50'
                          }`}>
                            {m.icon}
                          </div>
                          <span className={`text-[11px] sm:text-xs font-bold leading-tight ${isSelected ? 'text-[#7D0A14]' : 'text-slate-700'}`}>
                            {m.slot}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Preference: Veg / Non-Veg */}
                <div>
                  <label className="text-xs font-black uppercase text-slate-500 tracking-wider block mb-2.5">
                    Preference
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedPreference('Veg')}
                      className={`flex-1 py-3 px-4 rounded-xl border flex items-center justify-center gap-2.5 cursor-pointer transition-all ${
                        selectedPreference === 'Veg'
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-black ring-1.5 ring-emerald-500 shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-600 font-bold hover:bg-slate-50'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-xs border-2 border-emerald-600 flex items-center justify-center shrink-0">
                        <span className="w-2 h-2 rounded-full bg-emerald-600" />
                      </span>
                      <span className="text-xs sm:text-sm font-black">Veg</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPreference('Non-Veg')}
                      className={`flex-1 py-3 px-4 rounded-xl border flex items-center justify-center gap-2.5 cursor-pointer transition-all ${
                        selectedPreference === 'Non-Veg'
                          ? 'bg-rose-50 border-rose-600 text-rose-950 font-black ring-1.5 ring-rose-500 shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-600 font-bold hover:bg-slate-50'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-xs border-2 border-rose-600 flex items-center justify-center shrink-0">
                        <span className="w-2 h-2 rounded-full bg-rose-600" />
                      </span>
                      <span className="text-xs sm:text-sm font-black">Non-Veg</span>
                    </button>
                  </div>
                </div>

                {/* Big Prominent Next Button */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      // Automatically find the best default package for this meal time
                      const catId = selectedMealTime === 'Breakfast'
                        ? 'morning'
                        : selectedMealTime === 'Lunch'
                        ? 'afternoon'
                        : selectedMealTime === 'Snacks'
                        ? 'snacks'
                        : 'night';
                      const match = allCateringMenus.find(
                        (m) => m.category === catId && (selectedPreference === 'Veg' ? m.type === 'veg' : true)
                      ) || allCateringMenus[0];
                      setSelectedPackage(match);
                      setGuestCount(match.minGuests || 25);
                      setEventStep(2);
                    }}
                    className="w-full py-3.5 sm:py-4 rounded-2xl bg-[#7D0A14] hover:bg-[#60060E] text-white text-sm sm:text-base font-black shadow-lg shadow-red-950/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                  >
                    <span>View Available {selectedMealTime} Menus</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: AVAILABLE MENUS FOR SELECTED MEAL & GUEST COUNT */}
            {eventStep === 2 && (
              <div className="space-y-4 animate-in fade-in duration-200 pt-1">
                {/* Selected Meal Slot Indicator & Back Button */}
                <div className="flex items-center justify-between pb-1">
                  <button
                    type="button"
                    onClick={() => setEventStep(1)}
                    className="flex items-center gap-1 text-xs font-bold text-[#7D0A14] hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Change Meal Time</span>
                  </button>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-black text-amber-800">
                    {selectedMealTime} • {selectedPreference}
                  </span>
                </div>

                {/* Available Menus Selector for this slot */}
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase text-slate-600 tracking-wider block">
                    Choose Your Available Menu:
                  </label>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {allCateringMenus
                      .filter((m) => {
                        const catId = selectedMealTime === 'Breakfast'
                          ? 'morning'
                          : selectedMealTime === 'Lunch'
                          ? 'afternoon'
                          : selectedMealTime === 'Snacks'
                          ? 'snacks'
                          : 'night';
                        return m.category === catId;
                      })
                      .map((pkg) => {
                        const isSelected = selectedPackage?.id === pkg.id;
                        return (
                          <div
                            key={pkg.id}
                            onClick={() => {
                              setSelectedPackage(pkg);
                              if (guestCount < pkg.minGuests) setGuestCount(pkg.minGuests);
                            }}
                            className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                              isSelected
                                ? 'bg-amber-50/80 border-[#7D0A14] ring-2 ring-[#7D0A14]/20 shadow-xs'
                                : 'bg-white border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                isSelected ? 'border-[#7D0A14] bg-[#7D0A14]' : 'border-slate-300 bg-white'
                              }`}>
                                {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
                                  {pkg.title}
                                </div>
                                <div className="text-[10px] text-slate-500 truncate">
                                  {pkg.dishes.slice(0, 3).join(', ')}...
                                </div>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-xs sm:text-sm font-black text-[#7D0A14]">
                                ₹{pkg.price} <span className="text-[10px] font-normal text-slate-500">/{pkg.unit}</span>
                              </div>
                              <div className="text-[9px] text-slate-400 font-semibold">
                                Min. {pkg.minGuests}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Guest Count Slider & Quick Presets */}
                <div className="space-y-2 pt-1 border-t border-slate-100">
                  <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-slate-700">
                    <span>Number of Guests:</span>
                    <span className="text-[#7D0A14] font-black text-sm sm:text-base bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
                      {guestCount} Guests
                    </span>
                  </div>

                  <input
                    type="range"
                    min={selectedPackage?.minGuests || 10}
                    max="500"
                    step="5"
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full accent-[#7D0A14] cursor-pointer"
                  />

                  {/* Quick Preset Buttons */}
                  <div className="flex items-center justify-between gap-1.5 pt-0.5">
                    {[15, 25, 50, 100, 250].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setGuestCount(preset)}
                        className={`flex-1 py-1 text-[10px] sm:text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                          guestCount === preset
                            ? 'bg-[#7D0A14] text-white border-[#7D0A14]'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Target Date */}
                <div>
                  <label className="text-[11px] sm:text-xs font-bold text-slate-700 block mb-1">
                    Target Event Date:
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 bg-[#FAF5EC] focus:outline-none focus:ring-1 focus:ring-[#7D0A14]"
                  />
                </div>

                {/* Summary Quote Box */}
                <div className="p-3.5 bg-[#FAF5EC] rounded-2xl border border-[#EDE1D1] flex items-center justify-between text-xs sm:text-sm">
                  <div>
                    <div className="text-[10px] sm:text-[11px] uppercase font-bold text-slate-500">
                      Estimated Cost ({selectedPackage?.title || 'Selected Menu'})
                    </div>
                    <div className="text-lg sm:text-xl font-black text-[#7D0A14]">
                      ₹{((selectedPackage?.price || 249) * guestCount).toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] sm:text-xs text-slate-500 font-medium">
                      ₹{selectedPackage?.price || 249} / guest × {guestCount} guests
                    </div>
                  </div>
                  <ShieldCheck className="w-8 h-8 text-emerald-600 shrink-0" />
                </div>

                {/* Actions */}
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={handleWhatsAppInquiry}
                    className="w-full py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs sm:text-sm font-black shadow-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Confirm & Book on WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsEventModalOpen(false);
                      const catId = selectedMealTime === 'Breakfast'
                        ? 'morning'
                        : selectedMealTime === 'Lunch'
                        ? 'afternoon'
                        : selectedMealTime === 'Snacks'
                        ? 'snacks'
                        : 'night';
                      handleBrowseAllMenus(catId);
                    }}
                    className="w-full py-2 text-slate-600 hover:text-slate-900 text-xs font-bold transition-colors cursor-pointer text-center underline"
                  >
                    Explore all {selectedMealTime} menus on main page ↓
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================== */}
      {/* 7. DEDICATED CATERING ENQUIRY MODAL                         */}
      {/* =========================================================== */}
      {isEnquiryModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs animate-in fade-in duration-200 p-0 sm:p-4"
          onClick={() => setIsEnquiryModalOpen(false)}
        >
          <div
            className="bg-white rounded-t-[32px] sm:rounded-3xl max-w-lg w-full px-5 pt-4 pb-8 sm:p-7 space-y-4 shadow-2xl border border-slate-200 relative animate-in slide-in-from-bottom duration-250 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Sheet Drag Handle Pill */}
            <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto sm:hidden my-1" />

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200 shadow-2xs">
                  <ClipboardList className="w-5 h-5 text-amber-700" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                    Catering & Bulk Food Enquiry
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Hyderabad's trusted caterer • Quick quote & callback
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEnquiryModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors active:scale-95"
                title="Close enquiry modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isEnquirySubmitted ? (
              /* Success Confirmation State */
              <div className="py-6 sm:py-8 text-center space-y-4 animate-in zoom-in-95 duration-200">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-xl sm:text-2xl font-black text-slate-900">Enquiry Received!</h4>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                    Thank you, <span className="font-bold text-slate-900">{enquiryForm.name}</span>! Our Senior Catering Manager is preparing your customized proposal and will call you on <span className="font-bold text-slate-900">{enquiryForm.phone}</span> within 15 minutes.
                  </p>
                </div>

                <div className="p-3.5 bg-amber-50/80 rounded-2xl border border-amber-200 text-left text-xs space-y-1 max-w-sm mx-auto">
                  <div className="flex justify-between font-bold text-slate-700">
                    <span>Occasion:</span>
                    <span className="text-[#7D0A14]">{enquiryForm.occasion}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-700">
                    <span>Guests:</span>
                    <span className="text-[#7D0A14]">{enquiryForm.guests} Guests ({enquiryForm.preference})</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-700">
                    <span>Target Date:</span>
                    <span className="text-[#7D0A14]">{enquiryForm.date || 'Upcoming'} ({enquiryForm.mealTime})</span>
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-2.5 max-w-xs mx-auto">
                  <button
                    type="button"
                    onClick={() => handleWhatsAppEnquiry()}
                    className="w-full py-3 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs sm:text-sm font-black shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Chat on WhatsApp Directly</span>
                  </button>
                  <a
                    href="tel:+919121288450"
                    className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-amber-700" />
                    <span>Call Catering Desk (+91 91212 88450)</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsEnquiryModalOpen(false)}
                    className="text-xs text-slate-500 hover:text-slate-800 font-semibold underline mt-1 cursor-pointer"
                  >
                    Close Window
                  </button>
                </div>
              </div>
            ) : (
              /* Interactive Form State */
              <form onSubmit={handleSubmitEnquiry} className="space-y-4 pt-1">
                {/* Name & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-black uppercase text-slate-600 tracking-wider block mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh Varma"
                      value={enquiryForm.name}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 bg-[#FAF5EC] focus:outline-none focus:ring-1.5 focus:ring-[#7D0A14]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-black uppercase text-slate-600 tracking-wider block mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 98490 12345"
                      value={enquiryForm.phone}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 bg-[#FAF5EC] focus:outline-none focus:ring-1.5 focus:ring-[#7D0A14]"
                    />
                  </div>
                </div>

                {/* Occasion Type */}
                <div>
                  <label className="text-[11px] font-black uppercase text-slate-600 tracking-wider block mb-1.5">
                    Occasion Type
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Birthday Party',
                      'Wedding / Reception',
                      'Corporate Event',
                      'Housewarming',
                      'Pooja / Function',
                      'Bulk Order by Kg',
                      'Other'
                    ].map((occ) => (
                      <button
                        key={occ}
                        type="button"
                        onClick={() => setEnquiryForm({ ...enquiryForm, occasion: occ })}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                          enquiryForm.occasion === occ
                            ? 'bg-[#7D0A14] text-white border-[#7D0A14] shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {occ}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Guests & Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-black uppercase text-slate-600 tracking-wider block mb-1">
                      Expected Guests: <span className="text-[#7D0A14] font-black">{enquiryForm.guests}</span>
                    </label>
                    <input
                      type="number"
                      min="10"
                      max="5000"
                      value={enquiryForm.guests}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, guests: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 bg-[#FAF5EC] focus:outline-none focus:ring-1.5 focus:ring-[#7D0A14]"
                    />
                    <div className="flex gap-1 pt-1.5">
                      {['25', '50', '100', '250', '500+'].map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setEnquiryForm({ ...enquiryForm, guests: g.replace('+', '') })}
                          className="flex-1 py-0.5 text-[10px] rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold border border-slate-200"
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase text-slate-600 tracking-wider block mb-1">
                      Event Date
                    </label>
                    <input
                      type="date"
                      value={enquiryForm.date}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, date: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 bg-[#FAF5EC] focus:outline-none focus:ring-1.5 focus:ring-[#7D0A14]"
                    />
                  </div>
                </div>

                {/* Preference & Meal Timing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-black uppercase text-slate-600 tracking-wider block mb-1">
                      Food Preference
                    </label>
                    <select
                      value={enquiryForm.preference}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, preference: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 bg-[#FAF5EC] focus:outline-none focus:ring-1.5 focus:ring-[#7D0A14]"
                    >
                      <option value="Both Veg & Non-Veg">Both Veg & Non-Veg</option>
                      <option value="Pure Vegetarian">Pure Vegetarian</option>
                      <option value="Non-Vegetarian">Non-Vegetarian Only</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase text-slate-600 tracking-wider block mb-1">
                      Meal Timing
                    </label>
                    <select
                      value={enquiryForm.mealTime}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, mealTime: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 bg-[#FAF5EC] focus:outline-none focus:ring-1.5 focus:ring-[#7D0A14]"
                    >
                      <option value="Breakfast">Morning (Breakfast - 7 AM to 10:30 AM)</option>
                      <option value="Lunch">Afternoon (Lunch - 12 PM to 3:30 PM)</option>
                      <option value="High Tea & Snacks">Snacks (High Tea - 4 PM to 7 PM)</option>
                      <option value="Dinner">Night (Dinner - 7:30 PM to 11:30 PM)</option>
                    </select>
                  </div>
                </div>

                {/* Special Notes / Specific Dishes */}
                <div>
                  <label className="text-[11px] font-black uppercase text-slate-600 tracking-wider block mb-1">
                    Special Requirements (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Need Live Tandoori counter, Banana leaf service, A2 Ghee sweets, Jain food options..."
                    value={enquiryForm.notes}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, notes: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium text-slate-900 bg-[#FAF5EC] focus:outline-none focus:ring-1.5 focus:ring-[#7D0A14] resize-none"
                  />
                </div>

                {/* Actions */}
                <div className="space-y-2 pt-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-2xl bg-[#7D0A14] hover:bg-[#60060E] text-white text-xs sm:text-sm font-black shadow-lg shadow-red-950/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Submit Enquiry & Request Callback</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleWhatsAppEnquiry()}
                    className="w-full py-3 rounded-2xl bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs sm:text-sm font-black shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Send via WhatsApp (+91 91212 88450)</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* =========================================================== */}
      {/* 8. DETAILED MENU ITEM MODAL (ALL DISHES BREAKDOWN)          */}
      {/* =========================================================== */}
      {selectedMenuDetail && (
        <div
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-xs animate-in fade-in duration-200 p-0 sm:p-4"
          onClick={() => setSelectedMenuDetail(null)}
        >
          <div
            className="bg-white rounded-t-[32px] sm:rounded-3xl max-w-xl w-full px-5 pt-4 pb-8 sm:p-7 space-y-5 shadow-2xl border border-slate-200 relative animate-in slide-in-from-bottom duration-250 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Sheet Drag Handle Pill */}
            <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto sm:hidden my-1" />

            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      selectedMenuDetail.type === 'veg'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {selectedMenuDetail.type === 'veg' ? '🟢 Pure Veg' : '🔴 Non-Veg'}
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    {selectedMenuDetail.mealSlot}
                  </span>
                </div>
                <h3 className="text-lg sm:text-2xl font-black text-slate-900 font-serif leading-tight">
                  {selectedMenuDetail.title}
                </h3>
                <div className="text-sm font-black text-[#7D0A14]">
                  ₹{selectedMenuDetail.price}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    per {selectedMenuDetail.unit} (Min. {selectedMenuDetail.minGuests} {selectedMenuDetail.unit === 'box' ? 'boxes' : 'guests'})
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMenuDetail(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors active:scale-95 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Menu Description */}
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-[#FAF5EC] p-3.5 rounded-2xl border border-[#EDE1D1]">
              {selectedMenuDetail.description}
            </p>

            {/* Categorized Item Sections */}
            <div className="space-y-4">
              <h4 className="text-xs font-black uppercase text-slate-700 tracking-wider">
                Complete Itemized Inclusions:
              </h4>

              {selectedMenuDetail.sections?.map((sec, idx) => (
                <div key={idx} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                  <div className="text-xs sm:text-sm font-black text-[#7D0A14] flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>{sec.title}</span>
                  </div>
                  <ul className="space-y-1.5 pl-1">
                    {sec.items.map((item, itemIdx) => (
                      <li key={itemIdx} className="text-xs font-semibold text-slate-800 flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Bottom Actions */}
            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  handleBookMenuOnWhatsApp(selectedMenuDetail);
                  setSelectedMenuDetail(null);
                }}
                className="flex-1 py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs sm:text-sm font-black shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Book This Menu on WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => handleCustomiseMenu(selectedMenuDetail)}
                className="flex-1 py-3.5 rounded-2xl bg-[#7D0A14] hover:bg-[#60060E] text-white text-xs sm:text-sm font-black shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <ClipboardList className="w-4 h-4 text-amber-300" />
                <span>Customise with Chef</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
