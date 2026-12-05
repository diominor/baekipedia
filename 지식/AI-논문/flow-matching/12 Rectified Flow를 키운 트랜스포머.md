# Rectified Flow를 키운 트랜스포머

- 기록일: 2026-12-03
- 출처: Patrick Esser, Sumith Kulal, Andreas Blattmann, Rahim Entezari, Jonas Müller, Harry Saini, Yam Levi, Dominik Lorenz, Axel Sauer, Frederic Boesel, Dustin Podell, Tim Dockhorn, Zion English, Kyle Lacey, Alex Goodwin, Yannik Marek, Robin Rombach. Scaling Rectified Flow Transformers for High-Resolution Image Synthesis. arXiv:2403.03206, 2024-03-05. https://arxiv.org/abs/2403.03206
- 관련: [[01 흐름 매칭 개요|흐름 매칭 개요]] [[05 Rectified Flow|Rectified Flow]] [[04 Flow Matching|Flow Matching]]
- 태그: #AI논문 #RectifiedFlow #이미지생성

[[05 Rectified Flow|Rectified Flow]]를 고해상도 이미지까지 트랜스포머로 키운 논문이다. 성능 표의 숫자는 원문 칸을 대조하지 않았으므로 적지 않는다.

## 논문이 말하는 것

초록은 이렇게 시작한다. 확산 모델은 데이터가 노이즈로 가는 경로를 거꾸로 풀어 데이터를 만든다. rectified flow는 데이터와 노이즈를 직선으로 잇는 공식이다. 이론이 더 낫고 개념이 단순한데도, 그 시점에 주류 공식이 되지는 않았다고 본다. 논문은 이 공식을 트랜스포머로 키워 고해상도 이미지를 합성한다.

직선 공식 자체는 [[05 Rectified Flow|Rectified Flow]]에 있다. $X_t=t X_1+(1-t)X_0$이고 회귀 목표는 $X_1-X_0$이다. 이 논문의 기여는 그 공식을 큰 이미지 모델의 뼈대로 쓴다는 쪽이다. 어떤 깊이, 어떤 해상도, 어떤 FID인지는 여기서 표를 대조하지 않았다.

## 비유

실험실에서 되던 직선 도로를, 도시 전체의 교통망 크기로 깐다. 도로 규칙(직선 흐름)은 같고, 바뀌는 것은 길을 계산하는 신경망의 규모와 이미지라는 화물이다.

## 내 말로 다시 설명하기

1. 새 손실인가? 아니다. 직선 rectified flow를 큰 트랜스포머에 올린 논문이다.
2. 확산과 어디가 다른가? 노이즈를 예측하는 곡선 경로 대신, 데이터와 노이즈를 잇는 직선의 방향을 배운다.
3. 숫자를 왜 안 적나? 벤치마크 표는 이 노트를 쓸 때 원문에서 칸마다 확인하지 않았다. 확인하지 않은 수는 넣지 않는다.

이전: [[11 이산 흐름 매칭|이산 흐름 매칭]]
