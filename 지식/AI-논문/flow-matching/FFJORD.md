# FFJORD

- 기록일: 2026-12-03
- 출처: Will Grathwohl, Ricky T. Q. Chen, Jesse Bettencourt, Ilya Sutskever, David Duvenaud. FFJORD: Free-form Continuous Dynamics for Scalable Reversible Generative Models. arXiv:1810.01367, 2018-10-02. https://arxiv.org/abs/1810.01367
- 관련: [[흐름 매칭 개요]] [[Neural ODE]] [[Flow Matching]]
- 태그: #AI논문 #FFJORD #연속정규화흐름

가역 생성 모델의 likelihood는 변환의 부피 변화, 곧 Jacobian에 달려 있다. 변환을 ODE로 두면 determinant 대신 trace로 그 변화를 쓸 수 있다.

## 문제

likelihood 학습을 하는 normalizing flow는 Jacobian determinant가 싸게 나오게 구조를 제한한다. 구조를 풀면 determinant가 비싸다. 논문은 대안을 이렇게 둔다. 변환이 ODE이면 Jacobian trace로 충분하다.

## 핵심

[[Neural ODE]]의 flow $\dot x=f(x,t)$를 따라가면 로그 밀도의 변화는 vector field의 divergence다.

$$\frac{d}{dt}\log p(x(t))=-\operatorname{tr}\left(\frac{\partial f}{\partial x}\right).$$

trace는 determinant보다 싸고 vector field $f$의 모양을 삼각행렬처럼 묶지 않아도 된다. free-form이라는 이름이 여기서 나왔다. 학습은 이 CNF(continuous normalizing flow)의 maximum likelihood다. likelihood를 얻으려면 ODE를 시뮬레이션한다.

## 비유

상자가 흐르며 부풀거나 줄어드는 속도를, 상자 전체의 부피를 다시 재지 않고 각 방향의 늘어남만 더해서 본다. 그 합이 trace다.

## 한계와 뒤

[[Flow Matching]]과 [[OT-CFM]]은 이 maximum likelihood가 시뮬레이션에 묶여 있다고 본다. flow matching은 likelihood 대신 vector field regression으로 바꾸어 학습 루프에서 ODE를 풀지 않는다. 샘플링 때의 적분은 남는다.

## 파인만식 정리

변환을 ODE로 두면 likelihood에 필요한 부피 변화를 Jacobian determinant 대신 trace로 계산하게 되고, 그 덕에 normalizing flow의 구조 제약을 풀 수 있다.

가역 생성 모델에서 데이터의 likelihood를 구하려면 변환이 공간을 얼마나 늘리고 줄이는지 알아야 하고, 보통 그 양이 Jacobian determinant다. 일반 신경망에서는 determinant가 비싸서 기존 normalizing flow는 그 값이 싸게 나오도록 구조를 묶어 왔다. [[Neural ODE]]처럼 점이 vector field를 따라 연속으로 움직이면, 로그 밀도가 변하는 속도는 vector field의 Jacobian trace에 마이너스를 붙인 값이 된다. 본문 상자 비유대로 전체 부피를 다시 재지 않고 각 방향의 늘어남만 더하는 셈이다. 그래서 $f$의 모양을 제한하지 않아도 되고, free-form이라는 이름이 여기서 나온다. 대가로 likelihood 하나를 얻으려 해도 ODE를 시뮬레이션해야 하며, 이 비용을 뒤의 [[Flow Matching]]이 문제 삼는다.

### 스스로 묻고 답하기

1. determinant를 왜 피하나? 일반 신경망의 Jacobian determinant는 비싸다. ODE로 쓰면 로그 밀도의 미분이 trace다.
2. 학습은 무엇을 최대화하나? 데이터가 flow를 거꾸로 갔을 때의 likelihood다. 그 계산에 ODE 시뮬레이션이 들어간다.
3. flow matching은 무엇을 빼나? 학습 loss에서 그 시뮬레이션을 뺀다. vector field를 목표에 회귀한다.
4. trace로 바꾸면 비용 문제가 다 풀리나? determinant는 피했지만 학습 루프마다 ODE를 시뮬레이션해야 하는 부담은 그대로 남는다.

### 아직 막히는 곳

- 변환을 ODE로 쓰면 왜 로그 밀도의 변화가 determinant가 아니라 trace로 바뀌나? 본문은 결과 식만 적고 유도를 건너뛴다.
- 차원이 크면 trace 계산도 무겁지 않나? 본문은 determinant보다 싸다고만 적는다.
