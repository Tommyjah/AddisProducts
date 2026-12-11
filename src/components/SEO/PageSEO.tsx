import { Helmet } from 'react-helmet-async';
import { useSEO } from '../../utils/seo';
import { useLanguage } from '../../contexts/LanguageContext';

interface PageSEOProps {
  page: keyof typeof import('../../utils/seo').enTranslations;
  params?: Record<string, string>;
  customTitle?: string;
  customDescription?: string;
  customImage?: string;
  customUrl?: string;
}

export function PageSEO({
  page,
  params,
  customTitle,
  customDescription,
  customImage,
  customUrl,
}: PageSEOProps) {
  const { language } = useLanguage();
  const seoData = useSEO(page, params);

  const title = customTitle || seoData.title;
  const description = customDescription || seoData.description;
  const image = customImage || `${import.meta.env.VITE_APP_URL || 'https://addis-products.vercel.app'}/og-default.png`;
  const url = customUrl || window.location.href;

  return (
    <Helmet>
      <html lang={language} />
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Addis Products" />
      <meta property="og:locale" content={language === 'am' ? 'am_ET' : 'en_US'} />
      <meta property="og:locale:alternate" content={language === 'am' ? 'en_US' : 'am_ET'} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:site" content="@addisproducts" />
      <link rel="canonical" href={url} />
      <link rel="alternate" hreflang={language === 'am' ? 'am' : 'en'} href={url} />
      <link rel="alternate" hreflang={language === 'am' ? 'en' : 'am'} href={url} />
      <link rel="alternate" hreflang="x-default" href={url} />
      <meta name="theme-color" content="#06b6d4" />
      <meta name="color-scheme" content="dark light" />
    </Helmet>
  );
}

export function HomeSEO() {
  return <PageSEO page="home" />;
}

export function ProductsSEO() {
  return <PageSEO page="products" />;
}

export function ProductDetailSEO({ productName }: { productName: string }) {
  return <PageSEO page="productDetail" params={{ productName }} />;
}

export function GovernmentSEO() {
  return <PageSEO page="government" />;
}

export function SubmitSEO() {
  return <PageSEO page="submit" />;
}

export function LoginSEO() {
  return <PageSEO page="login" />;
}

export function RegisterSEO() {
  return <PageSEO page="register" />;
}

export function DashboardSEO() {
  return <PageSEO page="dashboard" />;
}

export function AboutSEO() {
  return <PageSEO page="about" />;
}

export function ContactSEO() {
  return <PageSEO page="contact" />;
}

export function PrivacySEO() {
  return <PageSEO page="privacy" />;
}

export function TermsSEO() {
  return <PageSEO page="terms" />;
}

export function GuidelinesSEO() {
  return <PageSEO page="guidelines" />;
}

export function PledgeSEO() {
  return <PageSEO page="pledge" />;
}

export function CollaborateSEO() {
  return <PageSEO page="collaborate" />;
}

export function GovernmentSubmitSEO() {
  return <PageSEO page="government" customTitle="Submit Government Proposal | Addis Products" customDescription="Submit a technology proposal for Ethiopian government needs. Track status from Submitted to Accepted." />;
}

export function GovernmentProposalDetailSEO({ proposalTitle }: { proposalTitle: string }) {
  return <PageSEO page="government" customTitle={`${proposalTitle} | Addis Products`} customDescription={`Government proposal: ${proposalTitle}. Track status, budget, and timeline.`} />;
}

export function AdminSEO() {
  return <PageSEO page="dashboard" />;
}

export function AuthCallbackSEO() {
  return <PageSEO page="login" />;
}