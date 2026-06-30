// Central place for Joshua's channel + contact details.

export const YOUTUBE_CHANNEL_ID = "UChj5xuCNiNJ4ahBCjTZvjvA"; // @joshuaprime
export const YOUTUBE_CHANNEL_URL = "https://youtube.com/@joshuaprime";

// His YouTube channel profile photo (used for the avatar).
export const PROFILE_IMAGE =
  "https://yt3.googleusercontent.com/4l33jI1OsnAzCwz5vebPiwj6kX_V6oHumpOfytiBXgOj46Fuqad4z6gsUV2fWsdOXjRRvXmXTQ=s400-c-k-c0x00ffffff-no-rj";

export const CONTACT = {
  name: "Joshua Adeshina",
  email: "joshuaadeyemiadeshina@gmail.com",
  puprimeEmail: "a.joshua@puprime.com",
  youtube: YOUTUBE_CHANNEL_URL,
  instagram: "https://www.instagram.com/yemcrown?igsh=MTRjZzNpaDN4cG1yMA==",
  facebook: "https://www.facebook.com/share/1ARF8DxXxr/",
};

export const SOCIAL_LINKS = [
  { label: "YouTube", href: CONTACT.youtube, icon: "▶" },
  { label: "Instagram", href: CONTACT.instagram, icon: "◎" },
  { label: "Facebook", href: CONTACT.facebook, icon: "f" },
  { label: "Email", href: `mailto:${CONTACT.email}`, icon: "✉" },
  { label: "PU Prime", href: `mailto:${CONTACT.puprimeEmail}`, icon: "★" },
];
