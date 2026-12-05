# OT-CFM

- 기록일: 2026-12-03
- 출처: Alexander Tong, Kilian Fatras, Nikolay Malkin, Guillaume Huguet, Yanlei Zhang, Jarrid Rector-Brooks, Guy Wolf, Yoshua Bengio. Improving and generalizing flow-based generative models with minibatch optimal transport. arXiv:2302.00482, 2023-02-01. https://arxiv.org/abs/2302.00482
- 관련: [[01 흐름 매칭 개요|흐름 매칭 개요]] [[04 Flow Matching|Flow Matching]] [[05 Rectified Flow|Rectified Flow]] [[07 확률적 보간, 흐름과 확산의 통합|확률적 보간, 흐름과 확산의 통합]]
- 태그: #AI논문 #OTCFM #최적수송

조건부 흐름 매칭에서 노이즈와 데이터를 어떻게 짝짓느냐가 길의 모양을 바꾼다. 미니배치 최적수송으로 짝을 고르면 흐름이 단순해진다.

## 문제

[[03 FFJORD|FFJORD]]처럼 시뮬레이션으로 최대가능도를 배우는 연속 정규화 흐름은 한계가 있다. [[04 Flow Matching|Flow Matching]]의 조건부 경로는 대개 데이터 하나와 독립인 노이즈를 잇는다. 그 독립 짝의 직선은 서로 교차하고, 평균 벡터장은 곧지 않다.

## 핵심

논문은 generalized conditional flow matching을 둔다. 확산의 회귀처럼 안정적인 목적식이고, 추론은 결정적 흐름이라 효율적이라고 한다. 출발 분포가 가우시안일 필요도 없고, 그 밀도를 계산할 필요도 없다.

짝 $(x_0,x_1)$을 독립으로 두면 [[04 Flow Matching|Flow Matching]], [[05 Rectified Flow|Rectified Flow]], [[06 확률적 보간|확률적 보간]]과 맞닿는 기본형이 된다. 같은 회귀를, 두 점의 결합만 최적수송 계획으로 바꾼 것이 OT-CFM이다. 동적 최적수송의 진짜 계획을 알 때 OT-CFM은 그 동적 수송을 근사한다고 한다.

진짜 계획은 데이터가 크면 비싸다. 미니배치 근사로 바꿔도 생성 문제의 해는 유지되고, 동적 최적수송 해에 대한 손해는 작다고 논문은 적는다 (3.2절). 회귀 목표의 분산도 줄어든다고 본다.

실험에서 OT-CFM은 학습이 더 효율적이고 추론 시간이 줄며, 동적 최적수송과 슈뢰딩거 다리의 근사가 나아졌다고 한다. 단일 세포 동역학, 이미지 생성, 비지도 이미지 변환에 썼다. 표의 숫자는 여기 적지 않는다. 슈뢰딩거 다리 쪽 변형은 SB-CFM이다.

## 비유

택배를 보낼 때 아무 창고와 아무 집을 잇으면 길이 겹친다. 같은 차수 안에서는 가까운 창고와 집을 먼저 짝짓는다. 그 짝의 직선은 덜 교차하고, 평균 속도가 단순해진다. 도시 전체의 최적 짝은 비싸니, 차수(미니배치) 안에서만 최적에 가깝게 고른다.

## 내 말로 다시 설명하기

1. [[04 Flow Matching|Flow Matching]]과 무엇이 다른가? 벡터장 회귀의 틀은 같다. 다른 것은 $(x_0,x_1)$의 결합이다. 독립 결합 대신 최적수송 결합을 쓴다.
2. 미니배치로 바꿔도 되나? 논문은 생성에는 여전히 맞고, 동적 최적수송에는 손해가 작다고 한다.
3. 출발이 가우시안이어야 하나? 이 논문의 CFM은 그렇지 않다고 한다. 출발 밀도 평가도 필요 없다고 한다.

이전: [[07 확률적 보간, 흐름과 확산의 통합|확률적 보간, 흐름과 확산의 통합]] · 다음: [[09 Flow Matching 가이드|Flow Matching 가이드]]
