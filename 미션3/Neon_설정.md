# 문의 저장 연결: Neon + Vercel

작성일: 2026-12-02
바탕: 미션3/MVP_요구사항.md (문의 폼 3칸 + 접수 시각 + 처리 기록 칸)

## 구조

소개 페이지(`site/index.html`) → 함수(`site/api/inquiry.js`) → Neon 데이터베이스

- 연결 문자열(비밀번호 포함)은 Vercel 환경 변수 `DATABASE_URL`에만 넣는다.
- 소개 페이지, GitHub, 채팅에는 연결 문자열을 넣지 않는다.
- 배포 폴더는 `site/`만이다. 업무일지·자료 같은 회사 문서는 배포되지 않는다.

## 1. Neon에서 할 일

1. neon.com에서 가입한다.
2. 새 프로젝트를 만든다. 이름은 `workq`, 지역은 가까운 곳(예: Singapore)을 고른다.
3. 왼쪽 메뉴 **SQL Editor**에서 아래 SQL을 실행한다.

```sql
create table inquiries (
  id bigint generated always as identity primary key,
  ref text not null unique,                      -- 고객에게 보여 주는 접수 번호
  created_at timestamptz not null default now(), -- 접수 시각
  email text not null,
  type text not null check (type in ('기능·사용법','가격·도입','보안·개인정보','오류·불만','제휴·기타')),
  body text not null,
  route text check (route in ('자동','담당자')),      -- 처리 경로 (담당자가 채움)
  status text not null default '접수' check (status in ('접수','답변완료')),
  first_reply_at timestamptz,                      -- 첫 답변 시각 (담당자가 채움)
  result text                                      -- 처리 결과 (담당자가 채움)
);
```

4. 프로젝트 첫 화면의 **Connect** 버튼을 눌러 연결 문자열(`postgresql://...`)을 복사한다. 아직 어디에도 붙여 넣지 않는다.

## 2. Vercel에서 할 일

1. vercel.com에 로그인하고 **Add New → Project**를 누른다.
2. GitHub 저장소 `workq`를 고른다.
3. **Root Directory**를 `site`로 바꾼다. (중요)
4. **Environment Variables**에 이름 `DATABASE_URL`, 값은 Neon에서 복사한 연결 문자열을 넣는다.
5. **Deploy**를 누른다.

## 3. 확인하는 방법

1. 배포된 주소를 열고 문의 폼을 채워 보낸다. 접수 번호가 나오면 성공이다.
2. Neon의 **Tables → inquiries**에서 방금 보낸 행이 보이는지 확인한다.
3. 담당자 확인 목록 = `status`가 '접수'인 행이다.

## 4. 이번 연결로 되는 것과 안 되는 것

| 되는 것 | 안 되는 것 |
|---|---|
| 문의 저장 (이메일·유형·내용·접수 시각·접수 번호) | 정책 문의 자동 답변 발송 |
| 담당자가 Neon 표에서 목록 확인, 처리 기록 입력 | 24시간 기한 알림 |
| 입력 검사(이메일 형식, 유형 5개, 내용 길이) | 재문의 자동 확인, 스팸 차단 |

- 소개 페이지 파일을 컴퓨터에서 그냥 열면(배포 전) 문의 보내기가 실패한다. 배포된 주소에서만 저장된다.

내가 정한 것 3가지:
Claude가 틀렸던 것 1가지:
내가 직접 고친 곳:
