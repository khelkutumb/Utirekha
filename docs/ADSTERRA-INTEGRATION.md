# Utirekha Adsterra integration

## Publisher placements

| Format | Publisher key | Script URL | Placement |
|---|---|---|---|
| 728×90 banner | `dfe5d76d7a28b48fe5ba7333e453ec79` | `https://bauval.org/22/dfe5d76d7a28b48fe5ba7333e453ec79` | Home page |
| 468×60 banner | `effbc8e282b7184030b02a9b191b8226` | `https://bauval.org/22/effbc8e282b7184030b02a9b191b8226` | All tools directory |
| 300×250 banner | `5389c2fdead268a730e93e58d6883b36` | `https://bauval.org/22/5389c2fdead268a730e93e58d6883b36` | About page |
| 160×600 banner | `8c62abfb7beb4810f3c537d77e9f8375` | `https://bauval.org/22/8c62abfb7beb4810f3c537d77e9f8375` | Contact page |
| 160×300 banner | `58f4fa82c89e2578fa007ba9891c057f` | `https://bauval.org/22/58f4fa82c89e2578fa007ba9891c057f` | Help page |
| Native banner | `0dc3e2531457095bacf1485728419498` | `https://bauval.org/21/0dc3e2531457095bacf1485728419498` | Privacy Policy page |
| 320×50 banner | `ef167d0c7b794a63bb249e19b2479a4f` | `https://bauval.org/22/ef167d0c7b794a63bb249e19b2479a4f` | Terms page |
| Smartlink | — | `https://araplhn.org/4/907ea22792154312dbbc4e3cc9b9eef3` | Clearly labelled sponsored link on public information pages |
| Popunder | — | `https://abscloud.org/1/8c6fff14dbce4bef7bdefad8e86f6785` | Loaded once after advertising consent |
| Social Bar | — | `https://bauval.org/14/b3de5065f197d62f5cdefe5754de96c0` | Loaded once after advertising consent |

## Consent behavior

- No Adsterra script is loaded until the visitor explicitly accepts optional advertising.
- Visitors can reject advertising and continue using all Utirekha tools.
- The footer's **Ad settings** control reopens the preference panel.
- If an accepted choice is revoked, the page reloads after saving the rejection so previously loaded third-party scripts are not left running in the current document.
- The choice is stored in local browser storage under `utirekha-ad-consent`.
- Banner and native placements are limited to the public pages listed above. Tool workspace pages do not receive banner/native placements.
- The Smartlink is labelled **Sponsored** and uses `rel="sponsored noopener noreferrer"`.

## Privacy and policy notes

The Privacy Policy and Cookie Policy explain that, after consent, Adsterra and its partners may process technical data such as IP address, browser/device information, page/referrer URL, ad views and interactions, and cookie or similar identifiers. Utirekha does not intentionally send text, passwords, files or other tool values entered into its utilities to Adsterra. Third-party processing is governed by the provider's own terms and policies.

## Verification checklist

- [ ] Verify that first-time visitors see the advertising choice before any Adsterra request is made.
- [ ] Select **Reject ads** and confirm no requests to `bauval.org`, `abscloud.org` or `araplhn.org` are made by the integration.
- [ ] Select **Accept ads** and confirm the correct banner/native placement appears on each mapped page.
- [ ] Confirm Social Bar and Popunder load only once per document.
- [ ] Navigate between routes and confirm banner scripts are not duplicated.
- [ ] Reopen **Ad settings**, reject advertising, and confirm the page reloads without Adsterra scripts.
- [ ] Test mobile and desktop layouts, especially the 160×600 placement on Contact.
- [ ] Review Adsterra publisher settings to disable unsuitable/adult creatives where the publisher dashboard offers those controls.

Ad presence in the code does not guarantee an impression or revenue. Actual delivery depends on the publisher account, visitor consent, browser behavior, ad availability and Adsterra's policies.
