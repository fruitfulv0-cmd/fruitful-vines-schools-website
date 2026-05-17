export type ProductType = "primary_dorm" | "secondary";

export interface ApplicationProduct {
  productType: ProductType;
  label: string;
  amountNaira: number;
  amountKobo: number;
  currency: "NGN";
  formKey: ProductType;
  // R2 object key inside R2_FORMS_BUCKET_NAME
  r2Key: string;
  // Filename sent to the browser on download
  downloadFilename: string;
}

export const APPLICATION_PRODUCTS: Record<ProductType, ApplicationProduct> = {
  primary_dorm: {
    productType: "primary_dorm",
    label: "Primary School / Dorm Application Form",
    amountNaira: 10_000,
    amountKobo: 1_000_000,
    currency: "NGN",
    formKey: "primary_dorm",
    r2Key: "forms/fvs-primary-dorm-application-form.pdf",
    downloadFilename: "FVS-Primary-Dorm-Application-Form.pdf",
  },
  secondary: {
    productType: "secondary",
    label: "Secondary School Application Form",
    amountNaira: 15_000,
    amountKobo: 1_500_000,
    currency: "NGN",
    formKey: "secondary",
    r2Key: "forms/fvs-secondary-application-form.pdf",
    downloadFilename: "FVS-Secondary-Application-Form.pdf",
  },
};

export function isProductType(value: unknown): value is ProductType {
  return value === "primary_dorm" || value === "secondary";
}

export function getProduct(productType: ProductType): ApplicationProduct {
  return APPLICATION_PRODUCTS[productType];
}
