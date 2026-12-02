# 문의 저장 연결: Supabase 설정

작성일: 2026-12-02
바탕: 미션3/MVP_요구사항.md (문의 폼 3칸 + 접수 시각 + 처리 기록 칸)

## 1. 직접 해야 하는 것

1. supabase.com에서 가입하고 새 프로젝트를 만든다. 이름은 자유, 지역은 가까운 곳(예: Seoul)을 고른다.
2. 프로젝트 화면 왼쪽 메뉴 **SQL Editor**에서 아래 2번의 SQL을 붙여 넣고 실행한다.
3. **Project Settings → API**에서 두 가지를 확인한다.
   - Project URL (예: `https://xxxx.supabase.co`)
   - 공개용 키 (`sb_publishable_`로 시작). 화면 코드에 넣어도 되는 키다.
4. 이 두 값만 소개 페이지 맨 아래 스크립트의 `SUPABASE_URL`, `SUPABASE_KEY` 자리에 넣는다.

> 비밀 키(`sb_secret_`로 시작)는 어디에도 쓰거나 붙여 넣지 않는다. 채팅에도 보내지 않는다.

## 2. 표 만들기 (SQL)

```sql
create table inquiries (
  id bigint generated always as identity primary key,
  ref text not null unique,                      -- 고객에게 보여 주는 접수 번호
  created_at timestamptz not null default now(), -- 접수 시각
  email text not null check (email ~ '^\S+@\S+\.\S+$'),
  type text not null check (type in ('기능·사용법','가격·도입','보안·개인정보','오류·불만','제휴·기타')),
  body text not null check (length(body) between 1 and 5000),
  route text check (route in ('자동','담당자')),      -- 처리 경로 (담당자가 채움)
  status text not null default '접수' check (status in ('접수','답변완료')),
  first_reply_at timestamptz,                      -- 첫 답변 시각 (담당자가 채움)
  result text                                      -- 처리 결과 (담당자가 채움)
);

alter table inquiries enable row level security;

-- 방문자는 새 문의를 넣기만 할 수 있고, 읽거나 고칠 수 없다.
create policy "방문자는 문의 접수만" on inquiries
  for insert to anon
  with check (route is null and status = '접수' and first_reply_at is null and result is null);
```

- 담당자 확인 목록은 Supabase 화면의 **Table Editor → inquiries**에서 본다. `status`가 '접수'인 행이 아직 답하지 않은 문의다.
- 방문자는 목록을 볼 수 없다. 이메일이 노출되지 않는다.

## 3. 이번 연결로 되는 것과 안 되는 것

| 되는 것 | 안 되는 것 |
|---|---|
| 문의 저장 (이메일·유형·내용·접수 시각·접수 번호) | 정책 문의 자동 답변 발송 |
| 담당자가 표에서 목록 확인, 처리 기록 입력 | 24시간 기한 알림 |
| 방문자가 남의 문의를 볼 수 없음 | 재문의 자동 확인 |

자동 답변 발송과 기한 알림은 서버 기능(Edge Function 등)이 필요해서 다음 단계로 둔다.

내가 정한 것 3가지:
Claude가 틀렸던 것 1가지:
내가 직접 고친 곳:
