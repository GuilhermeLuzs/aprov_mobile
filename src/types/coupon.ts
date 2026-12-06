export interface Coupon {
  id: string;
  companyId: string;
  title: string;
  description: string;
  coinCost: number;
  validUntil: string;
}

export interface CouponRedemption {
  id: string;
  couponId: string;
  title: string;
  description: string | null;
  validUntil: string | null;
  companyName: string;
  code: string;
  redeemedAt: string;
}
