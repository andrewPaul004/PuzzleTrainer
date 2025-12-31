# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e5]:
    - generic [ref=e6]:
      - heading "Welcome back" [level=1] [ref=e7]
      - paragraph [ref=e8]: Log in to continue your training
    - generic [ref=e9]:
      - alert [ref=e10]: Auth session or user missing
      - generic [ref=e11]:
        - text: Email
        - textbox "Email" [ref=e12]:
          - /placeholder: you@example.com
          - text: logout-test-1767224010803@example.com
      - generic [ref=e13]:
        - generic [ref=e14]:
          - generic [ref=e15]: Password
          - link "Forgot password?" [ref=e16] [cursor=pointer]:
            - /url: /reset-password
        - generic [ref=e17]:
          - textbox "Password" [ref=e18]:
            - /placeholder: Enter your password
            - text: SecurePass123!
          - button "Show password" [ref=e19]:
            - img [ref=e20]
      - generic [ref=e23]:
        - checkbox "Remember me" [ref=e24]
        - checkbox
        - generic [ref=e25] [cursor=pointer]: Remember me
      - button "Log In" [ref=e26]
    - paragraph [ref=e27]:
      - text: Don't have an account?
      - link "Sign up" [ref=e28] [cursor=pointer]:
        - /url: /signup
  - region "Notifications alt+T"
  - button "Open Next.js Dev Tools" [ref=e34] [cursor=pointer]:
    - img [ref=e35]
  - alert [ref=e38]
```