
export const Pricing = [
    {
        "id": 0,
        "name": "الباقة الأساسية",
        "price" :[
            {"duration": 30, "price": 470},
            {"duration": 365, "price": 4800},
        ]
    },
    {
        "id": 1,
        "name": "الباقة المتقدمة",
        "price" :[
            {"duration": 30, "price": 570},
            {"duration": 365, "price": 5500},
        ]
    },
    {
        "id": 2,
        "name": "باقة المؤسسات",
        "price" :[
            {"duration": 30, "price": 870},
            {"duration": 365, "price": 8000},
        ]
    }
]


export const getPlanPrice = (planId, duration) => {
  duration = parseInt(duration)
  console.log("planId", planId, "duration", duration)
  const plan = Pricing.find(p => p.id === planId);
  if (!plan) return null;

  const durationPrice = plan.price.find(p => p.duration === duration);
  if (!durationPrice) return null;

  console.log("durationPrice", durationPrice)
  return durationPrice.price;
};


export const getPlanName = (planId) => {
  const plan = Pricing.find(p => p.id === planId);
  return plan ? plan.name : null;
};