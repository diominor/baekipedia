# FFJORD

- 기록일: 2026-12-03
- 출처: Will Grathwohl, Ricky T. Q. Chen, Jesse Bettencourt, Ilya Sutskever, David Duvenaud. FFJORD: Free-form Continuous Dynamics for Scalable Reversible Generative Models. arXiv:1810.01367, 2018-10-02. https://arxiv.org/abs/1810.01367
- 관련: [[01 흐름 매칭 개요|흐름 매칭 개요]] [[02 Neural ODE|Neural ODE]] [[04 Flow Matching|Flow Matching]]
- 태그: #AI논문 #FFJORD #연속정규화흐름

가역 생성 모델의 가능도는 변환의 부피 변화, 곧 자코비안에 달려 있다. 변환을 ODE로 두면 행렬식 대신 대각합으로 그 변화를 쓸 수 있다.

## 문제

가능도 학습을 하는 정규화 흐름은 자코비안 행렬식이 싸게 나오게 구조를 제한한다. 구조를 풀면 행렬식이 비싸다. 논문은 대안을 이렇게 둔다. 변환이 ODE이면 자코비안 대각합으로 충분하다.

## 핵심

[[02 Neural ODE|Neural ODE]]의 흐름 $\dot x=f(x,t)$를 따라가면, 로그 밀도의 변화는 벡터장의 발산이다.

$$\frac{d}{dt}\log p(x(t))=-\operatorname{tr}\left(\frac{\partial f}{\partial x}\right).$$

대각합은 행렬식보다 싸고, 벡터장 $f$의 모양을 삼각행렬처럼 묶지 않아도 된다. 이름이 free-form인 이유다. 학습은 이 연속 정규화 흐름의 최대가능도다. 가능도를 얻으려면 ODE를 시뮬레이션한다.

## 비유

상자가 흐르며 부풀거나 줄어드는 속도를, 상자 전체의 부피를 다시 재지 않고 각 방향의 늘어남만 더해서 본다. 그 합이 대각합이다.

## 한계와 뒤

[[04 Flow Matching|Flow Matching]]과 [[08 OT-CFM|OT-CFM]]은 이 최대가능도가 시뮬레이션에 묶여 있다고 본다. 흐름 매칭은 가능도 대신 벡터장 회귀로 바꾸어, 학습 루프에서 ODE를 풀지 않는다. 샘플링 때의 적분은 남는다.

## 내 말로 다시 설명하기

1. 행렬식을 왜 피하나? 일반 신경망의 자코비안 행렬식은 비싸다. ODE로 쓰면 로그 밀도의 미분이 대각합이다.
2. 학습은 무엇을 최대화하나? 데이터가 흐름을 거꾸로 갔을 때의 가능도다. 그 계산에 ODE 시뮬레이션이 들어간다.
3. 흐름 매칭은 무엇을 빼나? 학습 손실에서 그 시뮬레이션을 뺀다. 벡터장을 목표에 회귀한다.

이전: [[02 Neural ODE|Neural ODE]] · 다음: [[04 Flow Matching|Flow Matching]]
