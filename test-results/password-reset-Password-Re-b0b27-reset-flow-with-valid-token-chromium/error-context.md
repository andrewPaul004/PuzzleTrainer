# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e5]:
    - generic [ref=e6]:
      - heading "Create New Password" [level=1] [ref=e7]
      - paragraph [ref=e8]: Enter your new password below
    - generic [ref=e9]:
      - generic [ref=e10]:
        - text: New Password
        - generic [ref=e11]:
          - textbox "New Password" [ref=e12]:
            - /placeholder: Enter new password
            - text: NewPassword123!
          - button "Toggle password visibility" [ref=e13]:
            - img [ref=e14]
        - paragraph [ref=e17]: Password must be at least 8 characters long
      - generic [ref=e18]:
        - text: Confirm Password
        - generic [ref=e19]:
          - textbox "Confirm Password" [ref=e20]:
            - /placeholder: Confirm new password
            - text: NewPassword123!
          - button "Toggle password visibility" [ref=e21]:
            - img [ref=e22]
      - button "Update Password" [ref=e25]
    - link "Back to login" [ref=e27] [cursor=pointer]:
      - /url: /login
      - img [ref=e28]
      - text: Back to login
  - region "Notifications alt+T"
  - button "Open Next.js Dev Tools" [ref=e35] [cursor=pointer]:
    - img [ref=e36]
  - alert [ref=e39]
```