# 문학 분석 자동 채움

## 2026-12-07 적용 상태

- Supabase 프로젝트 `xihhorwzikeewiurhdhr`에 `book-analysis` 함수와 사용량 제한 SQL을 배포했습니다.
- 새 `BIBLIO` API 키를 로컬 `.env.local`과 Supabase Edge Function Secret `OPENAI_API_KEY`에 저장했습니다. GitHub와 브라우저 번들에는 포함하지 않습니다. 앞서 저장에 실패한 키는 폐기했습니다.
- 연결 시험에서 OpenAI가 `credit_balance_exhausted`를 반환했습니다. **실제 분석 생성의 마지막 검증은 API 잔액 충전 후 가능합니다.** 서버 배포 성공을 모델 실행 성공으로 해석하지 않습니다.
- 공유 기록 충돌 응답도 서버에 적용했습니다. 기존 목록·감상·암호를 변경하지 않았습니다.

## 사용자가 할 일

1. [OpenAI API 결제 설정](https://platform.openai.com/settings/organization/billing/overview)을 열고 키를 만든 **Personal 조직**을 선택합니다. 잔액을 추가합니다. 결제와 충전 금액 선택은 사용자가 직접 진행합니다.
2. [공개 서가](https://9-elato.github.io/BIBLIOTHEQUE/)를 새로고침합니다.
3. 계정 기록: 책방지기 계정 로그인 → 상단 기록 아이콘 → **서가 → 책 선택 → 문학 분석 → AI로 빈 분석 항목 채우기**.
4. 공유 기록: **설정 → 계정·공유 → 4자리 번호로 공유 서가 열기 → 6자리 암호로 비공개 기록 열기 → 해당 책 수정 → AI로 빈 분석 항목 채우기**.
5. 스포일러 범위를 고르고 **빈 항목 분석 요청**을 누릅니다. 출처와 내용을 검토하여 필요한 항목만 선택합니다.
6. **선택한 초안을 빈 분석 칸에 넣기 → 문학 기록 저장**을 누릅니다. 초안 반영만으로 정식 기록이 저장되지는 않습니다.

분석 요청이 실패해도 개인 기록이나 기존 분석은 바뀌지 않습니다. ChatGPT에서 별도로 나눈 대화는 자동으로 가져오지 않습니다.

## 기존 공유 공간에 문학 기록을 보충할 때

처음 공유 공간을 발급하면 문학 분석·인물 관계도·재독 이력도 비공개 기록으로 함께 가져옵니다. 이전에 만든 공유 공간은 자동으로 계정 자료를 덮어쓰지 않습니다.

책방지기 계정으로 로그인한 상태에서 공유 공간을 6자리 암호로 연 뒤 **이 계정의 문학 기록 보충**을 누릅니다. 같은 책 ID의 누락된 문학 기록만 가져오고 이미 있는 공유 문학 기록은 유지합니다. 이후 공유 공간과 계정 기록은 각각 독립적으로 편집합니다.

## 보안·비용 제한

- 브라우저에는 OpenAI 키가 없습니다. `VITE_OPENAI_API_KEY` 같은 변수를 만들지 않습니다.
- 계정 로그인은 Supabase `/auth/v1/user`로 검증하고, 공유 편집은 6자리 암호 확인 후 받은 10분짜리 토큰을 DB에서 검증합니다. 4자리 공개 코드만으로는 AI를 요청할 수 없습니다.
- 게이트웨이 `verify_jwt=false`는 공유 토큰도 받기 위한 설정입니다. 함수 내부 인증을 제거하면 안 됩니다.
- 사용량 예약 함수는 `service_role`만 실행할 수 있습니다. `anon`과 `authenticated`에는 실행 권한이 없습니다.
- 기본 요청 제한: 소유자별 하루 5회, 전체 사이트 하루 20회, 동일 소유자 요청 사이 1분. UTC 자정에 일일 기준이 바뀝니다. 실패한 모델 요청도 예약 횟수에 포함합니다.
- OpenAI 요청에는 제목·저자·선택한 분석 항목·스포일러 범위만 보냅니다. 개인 감상·인용문·PIN·공유 편집 토큰은 OpenAI로 보내지 않습니다.
- 검색 호출 최대 2회, 출력 최대 3,500토큰. 기본 모델은 `gpt-4.1-mini`입니다. `store:false`로 Responses 객체의 저장을 요청하지 않지만, 이를 제공자의 모든 보관 정책을 없애는 설정으로 간주하지 않습니다.
- 실제 검색 응답에 포함된 HTTP(S) 출처만 받아들이고, 출처가 없는 항목은 채우지 않습니다. 출처 연결만으로 내용의 정확성이나 스포일러 배제가 보장되지는 않습니다.

## 유지보수·다시 배포

공식 Supabase CLI 3.5 기준, 저장소 폴더에서 실행합니다. 이미 인증되어 있으면 login은 반복하지 않습니다.

```powershell
npx supabase login
npx supabase db query --remote=xihhorwzikeewiurhdhr --file supabase/shared-record-conflicts.sql --yes
npx supabase db query --remote=xihhorwzikeewiurhdhr --file supabase/ai-analysis.sql --yes
npx supabase functions deploy book-analysis --remote=xihhorwzikeewiurhdhr --use-api --yes
```

키 교체는 [Edge Function Secrets](https://supabase.com/dashboard/project/xihhorwzikeewiurhdhr/functions/secrets)에서 `OPENAI_API_KEY`를 변경합니다. 키를 채팅, SQL Editor, GitHub Variables나 소스 코드에 붙이지 않습니다. 로컬 파일로 업로드한다면 업로드 파일에 이 키만 있는지 확인합니다.

[서버 함수](https://supabase.com/dashboard/project/xihhorwzikeewiurhdhr/functions) · [SQL Editor](https://supabase.com/dashboard/project/xihhorwzikeewiurhdhr/sql/new) · [OpenAI 사용량](https://platform.openai.com/usage)

## 검증 범위

인증 실패, 만료된 공유 토큰, CORS, 사용량 RPC 권한은 배포 서버에서 확인했습니다. 출처 필터·스포일러 범위·출력 실패·개인 기록 보존·동시 수정 병합은 자동 테스트로 검증했습니다. PC·모바일 크기의 서가 조작은 브라우저 자동 검사로 확인했으며 실제 기기 육안 검수는 수행하지 않았습니다.
