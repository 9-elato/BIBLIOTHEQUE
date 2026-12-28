# PC1·PC2·모바일 연결 — 새 Supabase 프로젝트

현재 공개 사이트: https://9-elato.github.io/BIBLIOTHEQUE/

아래 작업은 새 프로젝트용입니다. 이미 책이 저장된 서버에는 그대로 적용하지 말고 기존 공개 감상을 비공개 저장소로 옮기는 마이그레이션을 먼저 준비해야 합니다.

## 1. 기존 기록 백업

각 기기의 기존 브라우저에서 사이트 → 오른쪽 위 톱니바퀴 → 기기 간 기록 동기화 → 전체 기록 백업. 백업에는 편지와 개인 감상 원문이 포함되므로 공개 저장소에 올리지 않습니다. 브라우저 저장 데이터를 지우지 않습니다.

## 2. 새 프로젝트

새 Supabase 프로젝트에 공개 도서 테이블과 개인 기록 테이블을 준비합니다. 일반 이용자는 사이트에서 아이디를 만듭니다. 로그인용 이메일 계정을 발급할 필요가 없습니다.

## 3. 데이터베이스

새 설치에서는 `supabase/schema.sql`과 `supabase/account-records-migration.sql`을 먼저 검토하고 실행합니다. 초기 예시의 공개 도서 소유자 정책은 프로젝트의 운영자에 맞춰 설정합니다. 기존 서버에서는 두 파일을 다시 실행하지 않습니다.

이어서 아래 5절에 따라 입장과 공유 기능을 적용합니다. 공개 도서에는 감상·인용문을 보관하지 않습니다. 서버의 사용자별 권한으로 기록을 분리하며 서버 기록 자체가 종단 간 암호화되는 방식은 아닙니다.

## 4. GitHub 배포에 연결

프로젝트 Connect 창에서 Project URL, Settings → API Keys에서 Publishable key(`sb_publishable_...`)를 확인합니다. legacy anon 키도 사용할 수 있습니다. **secret 또는 service_role 키, 데이터베이스 비밀번호는 넣지 않습니다.**

GitHub 저장소 → Settings → Secrets and variables → Actions → **Variables** → New repository variable에 다음을 등록합니다. 현재 배포 파일은 Secrets가 아닌 Variables를 읽습니다.

| 이름 | 값 |
|---|---|
| VITE_SUPABASE_URL | https://프로젝트ID.supabase.co |
| VITE_SUPABASE_ANON_KEY | Publishable key 또는 legacy anon key |

변수 이름에 ANON이 있어도 publishable 키를 넣을 수 있습니다. 이 두 값은 웹앱에 포함되는 공개 설정입니다. 로그인 비밀번호는 GitHub에 넣지 않습니다.

수정 코드를 commit/push한 뒤 Actions → Deploy to GitHub Pages를 실행합니다. 변수만 수정해도 이전 빌드가 바뀌지 않으므로 **Run workflow로 새 빌드**가 필요합니다. 로컬 개발에서는 `.env.example`을 `.env.local`로 복사하여 같은 값을 넣고 개발 서버를 재시작합니다.

## 5. 아이디 입장과 공유

1. 기존 데이터가 있다면 백업을 확인합니다. [개인 도서관 SQL](supabase/manor-access.sql), [공유 서가 SQL](supabase/short-code-sharing.sql)을 순서대로 적용합니다. 기존 책과 기록은 그대로 두며 새 4자리 PIN을 소유자가 설정하기 전까지 이전 공유 기록은 잠겨 있습니다. 구버전 shared-record-conflicts.sql은 실행하지 않습니다.
2. 이전할 계정은 공개하기 전에 관리자 권한으로 `library_access.bind_reader`에 기존 사용자 UUID, 직접 지정한 공개 아이디, 32바이트 무작위 값을 소문자 64자리 16진수 문자열로 만든 뒤 그 문자열을 SHA-256으로 해시한 16진수 값, 공개 서재 관리 여부를 전달해 연결합니다. 원본 키는 당사자에게만 파일로 제공하며 사이트나 Git에는 올리지 않습니다. 이름·이메일로 자동 연결하지 않습니다.
3. 서버에서 `select public.manor_access('status','{}'::jsonb)->>'version'`의 결과가 2인지 확인하고 웹앱을 배포합니다. 아이디 목록은 공개됩니다. 로그인 시도 5회 실패 시 15분 동안 잠기며 공유 PIN은 별도로 제한됩니다.
4. 이전한 사용자는 **첫 비밀번호 설정**에서 키 파일을 선택합니다. 이후 모든 기기에서 아이디와 6자리 비밀번호로 입장합니다. 기존 계정의 원본 UUID를 유지하고 이메일 세션으로 이전한 개인 기록을 읽거나 수정하는 경로는 차단합니다. [기록 방식별 안내](README.md#이전-기록-이어가기)를 참고하세요.

## 6. 격리 검증

`npm test`와 `npm run build`를 실행합니다. Playwright와 @electric-sql/pglite가 있는 환경에서 `node scripts/verify-manor-login.mjs`로 DB 설치·재설치, 최초 연결과 입장, 공유·권한·동시 로그인, 모바일 조작을 시험합니다. 기본 브라우저는 Edge입니다. 테스트용 SQL은 빈 테스트 DB에서만 실행합니다.
