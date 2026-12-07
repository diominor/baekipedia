# Neural ODE

- 기록일: 2026-12-03
- 출처: Ricky T. Q. Chen, Yulia Rubanova, Jesse Bettencourt, David Duvenaud. Neural Ordinary Differential Equations. arXiv:1806.07366, 2018-06-19. https://arxiv.org/abs/1806.07366
- 관련: [[흐름 매칭 개요]] [[FFJORD]] [[Flow Matching]]
- 태그: #AI논문 #NeuralODE #연속정규화흐름

hidden state를 층마다 끊지 않고 그 미분을 신경망으로 두면 깊이가 연속이 된다. 출력은 black-box ODE 솔버가 계산한다.

## 문제

ResNet의 한 층은 $h_{n+1}=h_n+f(h_n)$이다. 층을 잘게 자르면 이 갱신은 ODE의 Euler step과 닮는다. 그렇다면 층 수를 정하는 대신, vector field 자체를 모델로 둘 수 있다.

## 핵심

$$\frac{d h(t)}{dt}=f(h(t), t, \theta).$$

$f$가 신경망이다. $h(0)$에서 $h(T)$까지는 수치 ODE 솔버가 적분한다. 논문은 이 연속 깊이 모델의 메모리 비용이 상수이고 입력마다 평가 전략을 바꾼다고 한다.

backprop은 모든 중간 step을 저장하지 않고 adjoint ODE를 거꾸로 풀어 gradient를 구한다. 그래서 메모리가 솔버의 step 수에 비례하지 않는다.

생성 모델로 쓰면 이 vector field가 밀도를 민다. 그 likelihood를 계산하는 쪽이 [[FFJORD]]다. 나중에 [[Flow Matching]]은 이 CNF(continuous normalizing flow)를 시뮬레이션 없이 학습한다.

## 비유

계단의 칸 수를 미리 정하지 않는다. 경사만 정해 두고 걸음 폭은 길의 굽이에 맡긴다. 경사가 신경망이고 걸음 폭은 ODE 솔버가 고른다.

## 한계와 뒤

학습과 샘플링이 적분 안에 들어 있다. [[FFJORD]]의 maximum likelihood 학습은 그 적분을 매번 돌려야 한다. [[Flow Matching]] 서문은 이 시뮬레이션 학습이 큰 데이터에서 막힌 이유라고 적는다.

## 파인만식 정리

ResNet의 층을 잘게 쪼갠 극한을 ODE로 보고, 층을 쌓는 대신 hidden state가 변하는 방향을 신경망으로 두는 모델이다.

ResNet 한 층은 지금 상태에 작은 변화량을 더하는 갱신이고, 이 모양은 ODE를 Euler step으로 푸는 것과 닮았다. 그래서 층 수를 미리 정하지 않고, 상태와 시간이 주어지면 어느 쪽으로 얼마나 변하는지를 신경망 $f$로 두고 실제 적분은 ODE 솔버에 맡긴다. 본문 비유의 경사가 $f$이고, 걸음 폭을 고르는 쪽이 솔버다. gradient는 중간 step을 모두 저장하는 대신 adjoint ODE를 거꾸로 풀어 구하니, 논문은 메모리 비용이 상수라고 한다. 이 vector field를 생성 모델로 쓰면 밀도를 밀어 옮기는 CNF가 되고, 뒤의 [[FFJORD]]와 [[Flow Matching]]은 같은 자리의 $f$를 어떻게 학습할지에서 갈린다.

### 스스로 묻고 답하기

1. 층은 어디 있나? discrete layer 대신 $\dot h=f(h,t)$가 있다. 깊이는 적분 시간이다.
2. 왜 메모리가 상수인가? 중간 step을 다 저장하지 않고 adjoint 방정식으로 gradient를 거꾸로 구하기 때문이다. 이건 논문이 말하는 연속 깊이 모델의 성질이다.
3. flow matching과 어디가 붙나? flow matching은 바로 이 $f$ 자리의 vector field를 배운다. 다만 학습할 때 ODE를 풀지 않아도 된다.
4. 메모리를 아끼면 학습도 싸지나? 메모리는 줄지만 학습과 샘플링은 여전히 적분 안에 들어 있다. [[FFJORD]]의 maximum likelihood 학습은 그 적분을 매번 돌려야 한다.

### 아직 막히는 곳

- adjoint ODE는 어떤 식이고, 중간 step을 저장하지 않고도 왜 gradient가 맞게 나오나? 본문은 식을 적지 않는다.
- "입력마다 평가 전략을 바꾼다"는 것은 솔버가 무엇을 보고 step을 고른다는 뜻인가?
