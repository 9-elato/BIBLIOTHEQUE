# PC1·PC2·모바일 연결 — 새 Supabase 프로젝트

현재 공개 사이트: https://9-elato.github.io/BIBLIOTHEQUE/

아래 작업은 새 프로젝트용입니다. 이미 책이 저장된 서버에는 그대로 적용하지 말고 기존 공개 감상을 비공개 저장소로 옮기는 마이그레이션을 먼저 준비해야 합니다.

## 1. 기존 기록 백업

각 기기의 기존 브라우저에서 사이트 → 오른쪽 위 톱니바퀴 → 기기 간 기록 동기화 → 전체 기록 백업. 백업에는 편지와 개인 감상 원문이 포함되므로 공개 저장소에 올리지 않습니다. 브라우저 저장 데이터를 지우지 않습니다.

## 2. 프로젝트와 로그인 계정 생성

1. https://supabase.com/dashboard 에 가입/로그인하고 New project를 선택합니다.
2. 프로젝트 이름(예: bibliotheque), 데이터베이스 비밀번호, 가까운 지역을 선택하고 생성이 끝날 때까지 기다립니다. 데이터베이스 비밀번호는 사이트 로그인 비밀번호가 아닙니다.
3. Authentication → Users → Add user → Create new user에서 본인이 사용할 이메일과 사이트 로그인 비밀번호로 계정을 만듭니다. 본인 이메일을 확인하고 자동 확인(Auto confirm)을 선택할 수 있습니다. 초대 이메일 방식은 이 사이트에서 비밀번호 설정 흐름을 아직 제공하지 않으므로 사용하지 않습니다.
4. 생성된 사용자의 UID(UUID)를 복사합니다. PC1·PC2·모바일은 이 하나의 계정으로 로그인합니다. 회원가입 화면은 제공하지 않습니다.
5. Authentication → URL Configuration의 Site URL을 `https://9-elato.github.io/BIBLIOTHEQUE/`로 설정합니다. 이메일/비밀번호 로그인이 활성화되어 있어야 합니다.

## 3. 데이터와 권한 설치

1. 이 저장소의 `supabase/schema.sql`을 엽니다. `YOUR_OWNER_AUTH_UID` 세 곳을 위 계정 UID로 바꾼 SQL을 Supabase SQL Editor에서 실행합니다. 따옴표는 유지합니다.
2. `supabase/account-records-migration.sql` 전체도 SQL Editor에서 실행합니다. 이 파일에는 UID를 바꿀 부분이 없습니다.
3. books와 account_records 두 테이블에 RLS가 활성화되었는지 확인합니다. books는 읽기 공개, 쓰기 소유자 한정입니다. account_records는 자기 계정 행만 읽고 쓸 수 있고 비로그인 사용자는 접근할 수 없습니다.

새 books 테이블은 notes/quote에 빈 문자열만 허용합니다. 앱은 감상·인용문을 account_records 안의 mll-private-book-notes-v1에 보냅니다. 메모·편지도 account_records에 저장합니다. 이는 로그인과 서버 권한으로 보호하는 방식이며 별도의 암호화 금고/종단 간 암호화 기능은 아닙니다.

## 4. GitHub 배포에 연결

프로젝트 Connect 창에서 Project URL, Settings → API Keys에서 Publishable key(`sb_publishable_...`)를 확인합니다. legacy anon 키도 사용할 수 있습니다. **secret 또는 service_role 키, 데이터베이스 비밀번호는 넣지 않습니다.**

GitHub 저장소 → Settings → Secrets and variables → Actions → **Variables** → New repository variable에 다음을 등록합니다. 현재 배포 파일은 Secrets가 아닌 Variables를 읽습니다.

| 이름 | 값 |
|---|---|
| VITE_SUPABASE_URL | https://프로젝트ID.supabase.co |
| VITE_SUPABASE_ANON_KEY | Publishable key 또는 legacy anon key |
| VITE_OWNER_UID | Authentication → Users에서 복사한 본인 UID |

변수 이름에 ANON이 있어도 publishable 키를 넣을 수 있습니다. 이 세 값은 웹앱에 포함되는 공개 설정입니다. 로그인 비밀번호는 GitHub에 넣지 않습니다.

수정 코드를 commit/push한 뒤 Actions → Deploy to GitHub Pages를 실행합니다. 변수만 수정해도 이전 빌드가 바뀌지 않으므로 **Run workflow로 새 빌드**가 필요합니다. 로컬 개발에서는 `.env.example`을 `.env.local`로 복사하여 같은 값을 넣고 개발 서버를 재시작합니다.

## 5. 이전 계정 유지와 간편 입장

기존 서버에서는 초기화 SQL을 다시 실행하지 마세요. 개인 접속 번호 기능에는 기존 `public.account_records` 테이블과 `extensions` 스키마의 pgcrypto가 필요합니다.

1. [SQL Editor](https://supabase.com/dashboard/project/xihhorwzikeewiurhdhr/sql/new)에서 프로젝트가 BIBLIOTHEQUE인지 확인합니다.
2. [개인 도서관 SQL](supabase/manor-access.sql) 전체를 새 쿼리에 붙여넣고 실행합니다. 공유 서가를 쓰거나 이전 공유 기능을 설치했다면 [공유 서가 SQL](supabase/short-code-sharing.sql)도 이어서 실행합니다. 기존 공유 서가의 내용과 코드는 보존하고 이전 암호와 임시 편집 세션은 폐기합니다. 공개 링크는 책·영화 목록만 제공하며 소유자 계정으로 입장해야 기록을 편집할 수 있습니다. 다른 프로젝트를 운영한다면 해당 프로젝트의 SQL Editor를 사용하세요.
3. 새 쿼리에서 `select public.manor_access('status','{}'::jsonb);`를 실행합니다. 결과에 `"version": 1`이 보이면 간편 입장 서버가 준비된 상태입니다. 배포한 사이트를 새로 고칩니다.
4. 홈에서 **4자리 설정**을 선택하고 기존 이메일 계정을 한 번 인증합니다. 또는 로그인 직후 **설정 → 계정·공유 → 기존 이메일 계정 → 4자리 비밀번호 설정**에서 등록합니다. 원본 ID가 유지됩니다. 이후에는 등록한 기기에서 4자리만 입력하면 됩니다. 복구 키 파일과 암호화 백업을 안전한 곳에 따로 보관합니다.
5. 다른 기기는 **입장 방법 → 다른 기기 연결**에서 복구 키와 번호를 입력합니다. 같은 도서관의 기록을 수정한 뒤 **설정 → 계정·공유 → 지금 동기화**로 양쪽의 저장 상태와 내용을 확인합니다.
6. 로그인 전 기록은 해당 기기에서 **이 브라우저의 기존 기록 합치기**로 가져옵니다. 공유 번호로 쓴 기록은 소유자 계정의 **계정·공유 → 공유받은 서가 열기**에서 번호를 열고 **소유자 기록 열기**를 선택합니다. 공개 서재에 책을 추가하는 작업은 소유자가 공개 관리 모드에서 별도로 실행합니다.

서버 SQL과 웹 배포는 각각 적용합니다. 간편 입장 서버가 준비되기 전에도 기존 이메일과 공유 서가를 사용할 수 있습니다. [기록 방식별 안내](README.md#이전-기록-이어가기)를 참고하세요.

공식 참고: https://supabase.com/docs/guides/getting-started/api-keys , https://supabase.com/docs/guides/auth/passwords
