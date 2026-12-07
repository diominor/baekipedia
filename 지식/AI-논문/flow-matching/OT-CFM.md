# OT-CFM

- 기록일: 2026-12-03
- 출처: Alexander Tong, Kilian Fatras, Nikolay Malkin, Guillaume Huguet, Yanlei Zhang, Jarrid Rector-Brooks, Guy Wolf, Yoshua Bengio. Improving and generalizing flow-based generative models with minibatch optimal transport. arXiv:2302.00482, 2023-02-01. https://arxiv.org/abs/2302.00482
- 관련: [[흐름 매칭 개요]] [[Flow Matching]] [[Rectified Flow]] [[확률적 보간, 흐름과 확산의 통합]]
- 태그: #AI논문 #OTCFM #최적수송

conditional flow matching에서 noise와 데이터를 어떻게 짝짓느냐가 길의 모양을 바꾼다. minibatch optimal transport(OT)로 pair를 고르면 flow가 단순해진다.

## 문제

[[FFJORD]]처럼 시뮬레이션으로 maximum likelihood를 배우는 CNF(continuous normalizing flow)는 한계가 있다. [[Flow Matching]]의 conditional path는 대개 데이터 하나와 독립인 noise를 잇는다. 그 독립 pair의 직선은 서로 교차하고 평균 vector field는 곧지 않다.

## 핵심

논문은 generalized conditional flow matching을 제안한다. diffusion의 regression처럼 안정적인 objective이고 추론은 deterministic flow라 효율적이라고 한다. 출발 분포가 가우시안일 필요도 없고 그 밀도를 계산할 필요도 없다.

pair $(x_0,x_1)$을 독립으로 두면 [[Flow Matching]], [[Rectified Flow]], [[확률적 보간]]과 맞닿는 기본형이 된다. regression은 그대로 두고 두 점의 coupling만 OT plan으로 바꾼 것이 OT-CFM이다. 논문에 따르면 dynamic OT의 진짜 plan을 알 때 OT-CFM은 그 dynamic OT를 근사한다.

진짜 plan은 데이터가 크면 비싸다. minibatch 근사로 바꿔도 생성 문제의 해는 유지되고 dynamic OT 해에 대한 손해는 작다고 논문은 적는다 (3.2절). regression target의 분산도 줄어든다고 본다.

실험에서 OT-CFM은 학습이 더 효율적이고 추론 시간이 줄며 dynamic OT와 Schrödinger bridge의 근사가 나아졌다고 한다. single-cell dynamics, 이미지 생성, unsupervised image translation에 썼다. 표의 숫자는 여기 적지 않는다. Schrödinger bridge 쪽 변형은 SB-CFM이다.

## 비유

택배를 보낼 때 아무 창고와 아무 집을 잇으면 길이 겹친다. 같은 차수 안에서는 가까운 창고와 집을 먼저 짝짓는다. 그 짝의 직선은 덜 교차하고 평균 속도가 단순해진다. 도시 전체의 최적 짝은 비싸니, 차수(minibatch) 안에서만 최적에 가깝게 고른다.

## 파인만식 정리

conditional flow matching의 regression은 그대로 두고 noise와 데이터의 pair를 minibatch OT로 고르면, 직선끼리 덜 교차해 flow가 단순해진다.

[[Flow Matching]]의 conditional path는 대개 데이터 하나와 그와 독립인 noise를 잇고, 그 길의 속도를 regression으로 맞춘다. 독립으로 뽑은 pair의 직선은 서로 교차하고, 한 위치를 지나는 여러 방향이 평균되면서 vector field가 곧지 않게 된다. 그래서 pair를 아무렇게나 잇지 않고 OT plan으로 고른다. 전체 데이터의 plan은 비싸니 minibatch 안에서만 고르는데, 논문은 그래도 생성 문제의 해는 유지되고 dynamic OT 해에 대한 손해는 작으며 regression target의 분산도 줄어든다고 적는다. 본문 택배 비유에서 같은 차수 안의 가까운 창고와 집을 먼저 짝짓는 대목이 이 minibatch OT다.

### 스스로 묻고 답하기

1. [[Flow Matching]]과 무엇이 다른가? vector field regression의 틀은 같다. $(x_0,x_1)$의 coupling이 다르다. independent coupling 대신 OT coupling을 쓴다.
2. minibatch로 바꿔도 되나? 논문은 생성에는 여전히 맞고 dynamic OT에는 손해가 작다고 한다.
3. 출발이 가우시안이어야 하나? 이 논문의 CFM은 그렇지 않고 출발 밀도 평가도 필요 없다고 한다.
4. [[Rectified Flow]]의 reflow와는 어디가 다른가? 둘 다 independent coupling의 교차를 줄이려 한다. reflow는 배운 ODE의 양 끝을 새 pair로 쓰고, OT-CFM은 pair 자체를 minibatch OT plan으로 고른다.

### 아직 막히는 곳

- minibatch 안에서만 OT를 풀어도 생성 문제의 해가 유지되는 이유는 무엇인가? 본문은 3.2절의 결론만 옮긴다.
- OT로 고른 pair는 왜 regression target의 분산을 줄이나?
- SB-CFM은 OT-CFM과 무엇이 다른가? 본문은 이름만 적는다.
