import React from "react";
import { useLanguage } from "./context/LanguageContext";
import "./App.css";

const schemes = [
  {
    name: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
    link: "https://pmkisan.gov.in/",
    status: "Active",
    description:
      "A central sector income support scheme providing ₹6,000 per year in three equal installments to small and marginal landholding farmer families.",
  },
  {
    name: "Pradhan Mantri Kisan MaanDhan Yojana (PM-KMY)",
    link: "https://agriwelfare.gov.in/en/FarmersWelDiv",
    status: "Active",
    description:
      "A contributory pension scheme for small and marginal farmers aged 18–40, offering a monthly pension of ₹3,000 after the age of 60.",
  },
  {
    name: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
    link: "https://pmfby.gov.in/",
    status: "Active",
    description:
      "A crop insurance scheme offering risk coverage against natural calamities, pests, and diseases for notified crops in notified areas.",
  },
  {
    name: "Modified Interest Subvention Scheme (MISS)",
    link: "https://dbtdacfw.gov.in/Schemes.aspx",
    status: "Active",
    description:
      "Scheme providing concessional interest on short-term agricultural loans up to ₹3 lakh, with extra subvention for prompt repayment or in case of natural calamities.",
  },
  {
    name: "Agriculture Infrastructure Fund (AIF)",
    link: "https://agriinfra.dac.gov.in/Home/EligibleProjects",
    status: "Active",
    description:
      "A medium-to-long term debt financing facility for investment in agriculture infrastructure, such as warehouses, cold storage, processing units, and logistics.",
  },
  {
    name: "Rashtriya Krishi Vikas Yojana (RKVY)",
    link: "https://agriwelfare.gov.in/en/RashtriyaDiv",
    status: "Active",
    description:
      "Launched as an umbrella scheme to ensure holistic development of agriculture and allied sectors, giving flexibility to states to plan and use funds.",
  },
  {
    name: "Sub-Mission on Agricultural Mechanization (SMAM)",
    link: "https://www.myscheme.gov.in/schemes/smam",
    status: "Active",
    description:
      "Provides financial assistance/subsidy for the purchase of farm machinery and equipment, and for setting up Custom Hiring Centres (CHCs).",
  },
  {
    name: "e-NAM (National Agriculture Market)",
    link: "https://enam.gov.in/",
    status: "Active",
    description:
      "An online trading platform linking APMC mandis across India to provide a unified agricultural market and transparent price discovery.",
  },
  {
    name: "Soil Health Card Scheme",
    link: "https://www.myscheme.gov.in/search/category/Agriculture%2CRural%20%26%20Environment",
    status: "Active",
    description:
      "Provides farmers with soil health cards indicating nutrient status of soil and recommending required fertilizers/amendments.",
  },
  {
    name: "Pradhan Mantri Krishi Sinchai Yojana (PMKSY)",
    link: "https://agriharyana.gov.in/applyschemes",
    status: "Active",
    description:
      "Aims to enhance irrigation coverage and water use efficiency via micro-irrigation and water conservation measures.",
  },
  {
    name: "National Mission on Sustainable Agriculture (NMSA)",
    link: "https://agri.odisha.gov.in/sites/default/files/2022-10/SCHEMES.pdf",
    status: "Active",
    description:
      "A mission to promote sustainable agricultural practices, especially in rainfed areas, focusing on soil and water conservation, climate adaptation, and integrated farming.",
  },
  {
    name: "National Food Security Mission (NFSM)",
    link: "https://agri.odisha.gov.in/sites/default/files/2022-10/SCHEMES.pdf",
    status: "Active",
    description:
      "Supports the production of pulses, oilseeds, and certain crops to increase food grain production while restoring soil fertility.",
  },
  {
    name: "Paramparagat Krishi Vikas Yojana (PKVY)",
    link: "https://www.moneycontrol.com/news/india/top-10-government-schemes-for-farmers-in-2025-13138263.html",
    status: "Active",
    description:
      "Promotes organic farming through a cluster approach, supporting inputs, certification, training, and marketing support.",
  },
  {
    name: "National Livestock Mission (NLM)",
    link: "https://dahd.gov.in/schemes-programmes",
    status: "Active",
    description:
      "Scheme under the Department of Animal Husbandry & Dairying, aiming to promote livestock productivity, including breed improvement, feed, and health.",
  },
  {
    name: "Rashtriya Gokul Mission (RGM)",
    link: "https://dahd.gov.in/schemes-programmes",
    status: "Active",
    description:
      "Focused on indigenous cattle breeds, improving their genetics, productivity, and conservation.",
  },
];

function Schemes() {
  const { t } = useLanguage();
  return (
    <main id="main-content" className="flex-1 bg-gradient-to-b from-green-50 via-white to-green-100 p-4 sm:p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold mb-8 text-gray-800 text-center sm:text-left">
            {t("schemes", "title")}
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {schemes.map((scheme) => (
              <div
                key={scheme.name}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition p-6 flex flex-col justify-between"
              >
                {/* Header */}
                <div className="flex justify-between items-start">
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
                    {scheme.name}
                  </h2>
                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      scheme.status === "Active"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {scheme.status === "Active" ? t("schemes", "active") : scheme.status}
                  </span>
                </div>

                {/* Description */}
                <p className="text-gray-600 text-sm mt-3 line-clamp-3">
                  {scheme.description}
                </p>

                {/* Eligibility */}
                {scheme.eligibility && (
                  <div className="mt-4">
                    <p className="font-semibold text-gray-700 text-sm">
                      Eligibility
                    </p>
                    <p className="text-gray-600 text-sm">
                      {scheme.eligibility}
                    </p>
                  </div>
                )}

                {/* Benefits */}
                {scheme.benefits && scheme.benefits.length > 0 && (
                  <div className="mt-4">
                    <p className="font-semibold text-gray-700 text-sm">
                      Benefits
                    </p>
                    <ul className="list-disc list-inside text-gray-600 text-sm space-y-1">
                      {scheme.benefits.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Learn More */}
                <div className="mt-6">
                  <a
                    href={scheme.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Learn more about ${scheme.name} (opens in new tab)`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-green-800 hover:text-green-950 border border-green-300 rounded-md px-3 py-1.5 hover:bg-green-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                  >
                    {t("schemes", "learnMore")}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
  );
}

export default Schemes;
