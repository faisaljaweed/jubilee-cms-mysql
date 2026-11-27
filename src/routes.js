import React from 'react';

import { Icon } from '@chakra-ui/react';
import {
  MdBarChart,
  MdPerson,
  MdHome,
  MdOutlineShoppingCart,
  MdArticle,
  MdVideoLibrary,
  MdRadio,
  MdImage,
  MdMap,
  MdCampaign,
  MdRecordVoiceOver,
  MdPeople,
  MdEvent,
  MdInfoOutline,
  MdDescription,
  MdTrendingUp,
  MdAccountBalance,
  MdAssessment,
  MdHowToVote,
  MdMail,
  MdImageAspectRatio,
  MdStar,
  MdAssignment,
} from 'react-icons/md';

// Admin Imports
import MainDashboard from 'views/admin/default';
import NFTMarketplace from 'views/admin/marketplace';
import Profile from 'views/admin/profile';
import DataTables from 'views/admin/dataTables';
// import RTL from 'views/admin/rtl';

// Auth Imports
import SignInCentered from 'views/auth/signIn';

// Media Center Imports
import News from 'views/admin/media/news';
import Interviews from 'views/admin/media/interviews';
import Partnerships from 'views/admin/media/partnerships';
import Events from 'views/admin/media/events';
import PolicyholderInfo from 'views/admin/media/policyholder-info';

import Commercials from 'views/admin/media/kit/commercials';
import Radio from 'views/admin/media/kit/radio';
import PressAdvertisements from 'views/admin/media/kit/pressAdvertisements';
import Outdoor from 'views/admin/media/kit/outdoor';
import OtherCampaigns from 'views/admin/media/kit/otherCampaigns';
import PostForm from 'views/admin/media/PostForm';
import InvestorForm from 'views/admin/investor/InvestorForm';

import InvestorCategoryList from 'views/admin/investor/InvestorCategoryList';

//Leads Import
import Leads from 'views/admin/leads';

//Banners Import
import Banners from 'views/admin/banners';
import BannerForm from 'views/admin/banners/BannerForm';

//Testimonials Import
import Testimonials from 'views/admin/testimonials';
import TestimonialForm from 'views/admin/testimonials/TestimonialForm';

import Orders from 'views/admin/orders';

const routes = [
  {
    name: 'Sign In',
    layout: '/auth',
    path: '/sign-in/default',
    component: <SignInCentered />,
  },
  {
    name: 'Dashboard',
    layout: '/admin',
    path: '/default',
    icon: <Icon as={MdHome} width="20px" height="20px" color="inherit" />,
    component: <MainDashboard />,
  },
  // {
  //   name: 'NFT Marketplace',
  //   layout: '/admin',
  //   path: '/nft-marketplace',
  //   icon: (
  //     <Icon
  //       as={MdOutlineShoppingCart}
  //       width="20px"
  //       height="20px"
  //       color="inherit"
  //     />
  //   ),
  //   component: <NFTMarketplace />,
  //   secondary: true,
  // },
  // {
  //   name: 'Data Tables',
  //   layout: '/admin',
  //   icon: <Icon as={MdBarChart} width="20px" height="20px" color="inherit" />,
  //   path: '/data-tables',
  //   component: <DataTables />,
  // },
  // {
  //   name: 'Profile',
  //   layout: '/admin',
  //   path: '/profile',
  //   icon: <Icon as={MdPerson} width="20px" height="20px" color="inherit" />,
  //   component: <Profile />,
  // },
  // UPDATED: Media Center with collapse: true for toggle
  {
    name: 'Media Center',
    collapse: true,
    icon: <Icon as={MdArticle} width="20px" height="20px" color="inherit" />,
    items: [
      {
        name: 'News',
        layout: '/admin',
        path: '/media/news',
        icon: (
          <Icon as={MdArticle} width="20px" height="20px" color="inherit" />
        ),
        component: <News />,
      },
      {
        name: 'Media Kit', // Shortened from "Media Kit / Advertisement Campaigns"
        collapse: true,
        icon: (
          <Icon as={MdCampaign} width="20px" height="20px" color="inherit" />
        ),
        items: [
          {
            name: 'Commercials',
            layout: '/admin',
            path: '/media/kit/commercials',
            icon: (
              <Icon
                as={MdVideoLibrary}
                width="20px"
                height="20px"
                color="inherit"
              />
            ),
            component: <Commercials />,
          },
          {
            name: 'Radio',
            layout: '/admin',
            path: '/media/kit/radio',
            icon: (
              <Icon as={MdRadio} width="20px" height="20px" color="inherit" />
            ),
            component: <Radio />,
          },
          {
            name: 'Press Ads', // Shortened
            layout: '/admin',
            path: '/media/kit/press-advertisements',
            icon: (
              <Icon as={MdImage} width="20px" height="20px" color="inherit" />
            ),
            component: <PressAdvertisements />,
          },
          {
            name: 'Outdoor',
            layout: '/admin',
            path: '/media/kit/outdoor',
            icon: (
              <Icon as={MdMap} width="20px" height="20px" color="inherit" />
            ),
            component: <Outdoor />,
          },
          {
            name: 'Other Campaigns',
            layout: '/admin',
            path: '/media/kit/other-campaigns',
            icon: (
              <Icon
                as={MdCampaign}
                width="20px"
                height="20px"
                color="inherit"
              />
            ),
            component: <OtherCampaigns />,
          },
        ],
      },
      {
        name: 'Interviews',
        layout: '/admin',
        path: '/media/interviews',
        icon: (
          <Icon
            as={MdRecordVoiceOver}
            width="20px"
            height="20px"
            color="inherit"
          />
        ),
        component: <Interviews />,
      },
      {
        name: 'Partnerships',
        layout: '/admin',
        path: '/media/partnerships',
        icon: <Icon as={MdPeople} width="20px" height="20px" color="inherit" />,
        component: <Partnerships />,
      },
      {
        name: 'Events',
        layout: '/admin',
        path: '/media/events',
        icon: <Icon as={MdEvent} width="20px" height="20px" color="inherit" />,
        component: <Events />,
      },
      {
        name: "Policyholder's Info",
        layout: '/admin',
        path: '/media/policyholder-info',
        icon: (
          <Icon as={MdInfoOutline} width="20px" height="20px" color="inherit" />
        ),
        component: <PolicyholderInfo />,
      },
    ],
  },

  // NEW: Investor Relations Group
  {
    name: 'Investor Relations',
    collapse: true,
    icon: (
      <Icon as={MdAccountBalance} width="20px" height="20px" color="inherit" />
    ),
    items: [
      {
        name: 'Investor Relations',
        layout: '/admin',
        path: '/investor/investor-relations',
        icon: (
          <Icon as={MdAccountBalance} width="20px" height="20px" color="inherit" />
        ),
        component: (
          <InvestorCategoryList
            title="Investor Relations"
            subCategory="investor_relations"
          />
        ),
      },
      {
        name: 'Financial Reports',
        layout: '/admin',
        path: '/investor/financial-reports',
        icon: (
          <Icon as={MdDescription} width="20px" height="20px" color="inherit" />
        ),
        component: (
          <InvestorCategoryList
            title="Financial Reports"
            subCategory="financial_reports"
          />
        ),
      },
      {
        name: '6 Years Financial Highlights',
        layout: '/admin',
        path: '/investor/six-years-financial-highlights',
        icon: (
          <Icon as={MdAssessment} width="20px" height="20px" color="inherit" />
        ),
        component: (
          <InvestorCategoryList
            title="6 Years Financial Highlights"
            subCategory="six_years_financial_highlights"
          />
        ),
      },
      {
        name: 'Growth at a Glance',
        layout: '/admin',
        path: '/investor/growth-at-a-glance',
        icon: (
          <Icon as={MdTrendingUp} width="20px" height="20px" color="inherit" />
        ),
        component: (
          <InvestorCategoryList
            title="Growth at a Glance"
            subCategory="growth_at_a_glance"
          />
        ),
      },
      {
        name: 'Jubilee Stock Updates',
        layout: '/admin',
        path: '/investor/jubilee-stock-updates',
        icon: (
          <Icon as={MdBarChart} width="20px" height="20px" color="inherit" />
        ),
        component: (
          <InvestorCategoryList
            title="Jubilee Stock Updates"
            subCategory="jubilee_stock_updates"
          />
        ),
      },
      {
        name: 'Corporate Governance Documents',
        layout: '/admin',
        path: '/investor/corporate-governance-documents',
        icon: (
          <Icon as={MdDescription} width="20px" height="20px" color="inherit" />
        ),
        component: (
          <InvestorCategoryList
            title="Corporate Governance Documents"
            subCategory="corporate_governance_documents"
          />
        ),
      },
      {
        name: 'General Meetings',
        layout: '/admin',
        path: '/investor/general-meetings',
        icon: (
          <Icon as={MdPeople} width="20px" height="20px" color="inherit" />
        ),
        component: (
          <InvestorCategoryList
            title="General Meetings"
            subCategory="general_meetings"
          />
        ),
      },
      {
        name: 'Pattern of Shareholding',
        layout: '/admin',
        path: '/investor/pattern-of-shareholding',
        icon: (
          <Icon as={MdPeople} width="20px" height="20px" color="inherit" />
        ),
        component: (
          <InvestorCategoryList
            title="Pattern of Shareholding"
            subCategory="pattern_of_shareholding"
          />
        ),
      },
      {
        name: 'Corporate Briefing',
        layout: '/admin',
        path: '/investor/corporate-briefing',
        icon: (
          <Icon as={MdPeople} width="20px" height="20px" color="inherit" />
        ),
        component: (
          <InvestorCategoryList
            title="Corporate Briefing"
            subCategory="corporate_briefing"
          />
        ),
      },
      {
        name: 'Election Held on June 29, 2026',
        layout: '/admin',
        path: '/investor/election-held-on-june-29-2026',
        icon: (
          <Icon as={MdHowToVote} width="20px" height="20px" color="inherit" />
        ),
        component: (
          <InvestorCategoryList
            title="Election Held on June 29, 2026"
            subCategory="election_held_on_june_29_2026"
          />
        ),
      },
    ],
  },

  // Leads
  {
    name: 'Leads',
    layout: '/admin',
    path: '/leads',
    icon: <Icon as={MdMail} width="20px" height="20px" color="inherit" />,
    component: <Leads />,
  },

  // Orders

  {
    name: 'Orders',
    layout: '/admin',
    path: '/orders',
    icon: <Icon as={MdAssignment} width="20px" height="20px" color="inherit" />,
    component: <Orders />,
  },

  // Banners
  {
    name: 'Banners',
    layout: '/admin',
    path: '/banners',
    icon: (
      <Icon
        as={MdImageAspectRatio}
        width="20px"
        height="20px"
        color="inherit"
      />
    ),
    component: <Banners />,
  },

  {
    name: 'Testimonials',
    layout: '/admin',
    path: '/testimonials',
    icon: <Icon as={MdStar} width="20px" height="20px" color="inherit" />,
    component: <Testimonials />,
  },

  {
    path: '/media/post/create',
    layout: '/admin',
    component: <PostForm />,
  },
  {
    path: '/media/post/edit/:id',
    layout: '/admin',
    component: <PostForm />,
  },

  {
    path: '/investor/post/create',
    layout: '/admin',
    component: <InvestorForm />,
  },
  {
    path: '/investor/post/edit/:id',
    layout: '/admin',
    component: <InvestorForm />,
  },

  // Add hidden form routes (after existing PostForm routes)
  {
    path: '/banners/create',
    layout: '/admin',
    component: <BannerForm />,
  },
  {
    path: '/banners/edit/:id',
    layout: '/admin',
    component: <BannerForm />,
  },

  {
    path: '/testimonials/create',
    layout: '/admin',
    component: <TestimonialForm />,
  },
  {
    path: '/testimonials/edit/:id',
    layout: '/admin',
    component: <TestimonialForm />,
  },
  // {
  //   name: 'Sign In',
  //   layout: '/auth',
  //   path: '/sign-in',
  //   icon: <Icon as={MdLock} width="20px" height="20px" color="inherit" />,
  //   component: <SignInCentered />,
  // },
  // {
  //   name: 'RTL Admin',
  //   layout: '/rtl',
  //   path: '/rtl-default',
  //   icon: <Icon as={MdHome} width="20px" height="20px" color="inherit" />,
  //   component: <RTL />,
  // },
];

export default routes;
