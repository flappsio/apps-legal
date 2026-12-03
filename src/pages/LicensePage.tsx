import React from "react";
import { MIT_LICENSE_DATA } from "@/data/licenseData";
import { LegalLayout } from "@/components/layout/LegalLayout";
import { SEOHead } from "@/components/seo/SEOHead";

export const LicensePage: React.FC = () => (
  <>
    <SEOHead
      title={`${MIT_LICENSE_DATA.title} | flappsio`}
      description="Open source license information for Crossio and related software."
      canonicalPath="/license"
      localized={false}
    />
    <LegalLayout document={MIT_LICENSE_DATA} />
  </>
);
